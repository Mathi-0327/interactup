import { NextResponse } from "next/server";
import { z } from "zod";
import {
  formatAuthEmailError,
  getRequestOrigin,
  hashPassword,
  isRateLimitErrorMessage,
  setSessionCookie,
  toSafeUser,
} from "@/lib/auth";
import { genId, readDb, writeDb } from "@/lib/store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { User } from "@/lib/types";

const SignupSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(6).max(100),
  organization: z.string().min(2).max(120),
  persona: z.enum(["student", "college", "company", "explorer"]).default("student"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = SignupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please fill all fields (password min 6 characters)." },
        { status: 400 }
      );
    }

    const normalizedEmail = parsed.data.email.trim().toLowerCase();
    const origin = getRequestOrigin(req);

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password: parsed.data.password,
          options: {
            emailRedirectTo: `${origin}/auth/callback`,
            data: {
              name: parsed.data.name.trim(),
              organization: parsed.data.organization.trim(),
              persona: parsed.data.persona,
            },
          },
        });
        if (error) {
          return NextResponse.json(
            { error: formatAuthEmailError(error.message) },
            { status: isRateLimitErrorMessage(error.message) ? 429 : 400 }
          );
        }
        const requiresEmailVerification = !data.session;
        return NextResponse.json(
          {
            requiresEmailVerification,
            message: requiresEmailVerification
              ? "Account created! Please check your inbox and click the verification link to activate your account."
              : "Account created and verified.",
            user: data.user
              ? {
                  id: data.user.id,
                  name: parsed.data.name.trim(),
                  email: normalizedEmail,
                  role: "member",
                  organization: parsed.data.organization.trim(),
                  persona: parsed.data.persona,
                  portfolioPublic: false,
                  streakDays: 1,
                  createdAt: data.user.created_at,
                }
              : null,
          },
          { status: 201 }
        );
      }
    }

    const db = readDb();
    if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const newUser: User = {
      id: genId("usr"),
      name: parsed.data.name.trim(),
      email: normalizedEmail,
      passwordHash: hashPassword(parsed.data.password),
      role: "member",
      organization: parsed.data.organization.trim(),
      persona: parsed.data.persona,
      bio: "",
      portfolioPublic: false,
      streakDays: 1,
      lastActivityDate: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    writeDb(db);

    const safeUser = toSafeUser(newUser);
    await setSessionCookie(safeUser);
    return NextResponse.json({ user: safeUser, requiresEmailVerification: false }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not create account." }, { status: 500 });
  }
}
