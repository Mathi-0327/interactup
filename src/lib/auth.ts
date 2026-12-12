import crypto from "crypto";
import { cookies } from "next/headers";
import { createSupabaseServerClient } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/config";
import type { SafeUser, User } from "./types";

const SESSION_COOKIE_NAME = "iu_nexus_session";
const SECRET =
  process.env.NEXUS_SESSION_SECRET || "interactup-nexus-local-dev-secret-2026";

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

interface SessionPayload {
  userId: string;
  email: string;
  role: User["role"];
  exp: number;
}

export function signSessionToken(payload: Omit<SessionPayload, "exp">): string {
  const full: SessionPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  };
  const data = Buffer.from(JSON.stringify(full)).toString("base64url");
  const sig = crypto.createHmac("sha256", SECRET).update(data).digest("base64url");
  return `${data}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const [data, sig] = token.split(".");
    if (!data || !sig) return null;
    const expected = crypto.createHmac("sha256", SECRET).update(data).digest("base64url");
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const decoded = JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as SessionPayload;
    if (!decoded.exp || decoded.exp < Date.now()) return null;
    return decoded;
  } catch {
    return null;
  }
}

export function signResetToken(email: string): string {
  const payload = {
    email: email.toLowerCase(),
    purpose: "password_reset",
    exp: Date.now() + 1000 * 60 * 30, // 30 minutes
  };
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", SECRET).update(data).digest("base64url");
  return `${data}.${sig}`;
}

export function verifyResetToken(token: string): string | null {
  try {
    const [data, sig] = token.split(".");
    if (!data || !sig) return null;
    const expected = crypto.createHmac("sha256", SECRET).update(data).digest("base64url");
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const decoded = JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as {
      email: string;
      purpose: string;
      exp: number;
    };
    if (decoded.purpose !== "password_reset" || decoded.exp < Date.now()) return null;
    return decoded.email;
  } catch {
    return null;
  }
}

export async function setSessionCookie(user: SafeUser) {
  const token = signSessionToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getSessionPayload(): Promise<SessionPayload | null> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user && user.email) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", user.id)
            .maybeSingle();
          const role = (profile?.role as User["role"]) || "member";
          return {
            userId: user.id,
            email: user.email,
            role,
            exp: Date.now() + 1000 * 60 * 60,
          };
        }
      }
    } catch {
      // Fall through to cookie check
    }
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export function toSafeUser(user: User): SafeUser {
  const { passwordHash: _ignored, ...safe } = user;
  void _ignored;
  return safe;
}

export function getRequestOrigin(req: Request): string {
  const forwardedHost = req.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || req.headers.get("host")?.trim();
  const forwardedProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  if (host) {
    const proto = forwardedProto || (host.startsWith("localhost") ? "http" : "https");
    return `${proto}://${host}`;
  }
  return new URL(req.url).origin;
}

export function isRateLimitErrorMessage(message: string): boolean {
  return /rate limit/i.test(message);
}

export function formatAuthEmailError(message: string): string {
  if (isRateLimitErrorMessage(message)) {
    return "Email sending limit reached (Supabase's default mailer allows 2 auth emails/hour). Wait up to an hour, or configure Custom SMTP in Supabase Authentication Settings.";
  }
  return message;
}

export async function getCurrentSafeUser(): Promise<SafeUser | null> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user && user.email) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .maybeSingle();
          return {
            id: user.id,
            name:
              profile?.name ||
              (user.user_metadata?.name as string) ||
              (user.user_metadata?.full_name as string) ||
              user.email.split("@")[0],
            email: user.email,
            role: (profile?.role as User["role"]) || "member",
            organization: profile?.organization || "",
            persona: (profile?.persona as User["persona"]) || "student",
            bio: profile?.bio || "",
            portfolioPublic: Boolean(profile?.portfolio_public),
            streakDays: profile?.streak_days ?? 1,
            lastActivityDate: profile?.last_activity_date || undefined,
            createdAt: user.created_at,
          };
        }
        return null;
      }
    } catch {
      // Fall through to local store
    }
  }

  const session = await getSessionPayload();
  if (!session) return null;
  const { readDb } = await import("./store");
  const db = readDb();
  const localUser = db.users.find((u) => u.id === session.userId);
  return localUser ? toSafeUser(localUser) : null;
}
