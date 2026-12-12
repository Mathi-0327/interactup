import { NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword, verifyResetToken } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const ResetSchema = z.object({
  password: z.string().min(6).max(100),
  token: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = ResetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const { error } = await supabase.auth.updateUser({
          password: parsed.data.password,
        });
        if (error) {
          return NextResponse.json({ error: error.message }, { status: 400 });
        }
        return NextResponse.json({ ok: true, message: "Password updated successfully." });
      }
    }

    if (!parsed.data.token) {
      return NextResponse.json({ error: "Missing or expired reset token." }, { status: 400 });
    }
    const email = verifyResetToken(parsed.data.token);
    if (!email) {
      return NextResponse.json({ error: "Invalid or expired reset link." }, { status: 400 });
    }

    const db = readDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }
    user.passwordHash = hashPassword(parsed.data.password);
    writeDb(db);
    return NextResponse.json({ ok: true, message: "Password updated. You can now sign in." });
  } catch {
    return NextResponse.json({ error: "Failed to reset password." }, { status: 500 });
  }
}
