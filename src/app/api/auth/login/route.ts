import { NextResponse } from "next/server";
import { z } from "zod";
import { setSessionCookie, toSafeUser, verifyPassword } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please enter a valid email and password." }, { status: 400 });
    }

    const email = parsed.data.email.trim().toLowerCase();

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password: parsed.data.password,
        });
        if (error) {
          const msg = error.message.toLowerCase().includes("email not confirmed")
            ? "Please verify your email address via the link sent to your inbox before signing in."
            : "Invalid email or password.";
          return NextResponse.json({ error: msg }, { status: 401 });
        }
        if (data.user) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", data.user.id)
            .maybeSingle();
          return NextResponse.json({
            user: {
              id: data.user.id,
              name:
                profile?.name ||
                (data.user.user_metadata?.name as string) ||
                email.split("@")[0],
              email: data.user.email || email,
              role: profile?.role || "member",
              organization: profile?.organization || "",
              persona: profile?.persona || "student",
              bio: profile?.bio || "",
              portfolioPublic: Boolean(profile?.portfolio_public),
              streakDays: profile?.streak_days ?? 1,
              createdAt: data.user.created_at,
            },
          });
        }
      }
    }

    const db = readDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }
    const safeUser = toSafeUser(user);
    await setSessionCookie(safeUser);
    return NextResponse.json({ user: safeUser });
  } catch {
    return NextResponse.json({ error: "Unable to sign in right now." }, { status: 500 });
  }
}
