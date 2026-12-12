import { NextResponse } from "next/server";
import { getRequestOrigin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const origin = getRequestOrigin(request);
  const code = searchParams.get("code");
  const rawNext = searchParams.get("next") ?? "/me";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/me";
  const oauthErr = searchParams.get("error_description") || searchParams.get("error");

  if (oauthErr) {
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent(oauthErr)}`
    );
  }

  if (code) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        return NextResponse.redirect(`${origin}${next}`);
      }
      return NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent(error.message)}`
      );
    }
  }

  return NextResponse.redirect(`${origin}/login?error=verification_failed`);
}
