import { NextResponse } from "next/server";
import { z } from "zod";
import {
  formatAuthEmailError,
  getRequestOrigin,
  isRateLimitErrorMessage,
  signResetToken,
} from "@/lib/auth";
import { readDb } from "@/lib/store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const ForgotSchema = z.object({
  email: z.string().email(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = ForgotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const email = parsed.data.email.trim().toLowerCase();
    const origin = getRequestOrigin(req);

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${origin}/auth/callback?next=/reset-password`,
        });
        if (error) {
          return NextResponse.json(
            { error: formatAuthEmailError(error.message) },
            { status: isRateLimitErrorMessage(error.message) ? 429 : 400 }
          );
        }
        return NextResponse.json({
          ok: true,
          mode: "supabase",
          message:
            "If an account exists for that email, a password reset link has been sent to your inbox.",
        });
      }
    }

    // Local preview fallback: issue signed short-lived reset link when email exists
    const db = readDb();
    const exists = db.users.some((u) => u.email.toLowerCase() === email);
    const localResetUrl = exists
      ? `/reset-password?token=${encodeURIComponent(signResetToken(email))}`
      : undefined;

    return NextResponse.json({
      ok: true,
      mode: "local",
      message:
        "If an account exists for that email, reset instructions are ready. Configure Supabase in .env.local to deliver real emails.",
      localResetUrl,
    });
  } catch {
    return NextResponse.json({ error: "Unable to process password reset request." }, { status: 500 });
  }
}
