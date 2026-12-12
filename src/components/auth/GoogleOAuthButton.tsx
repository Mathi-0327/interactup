"use client";

import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface GoogleOAuthButtonProps {
  nextUrl: string;
  onError: (message: string) => void;
}

export function GoogleOAuthButton({ nextUrl, onError }: GoogleOAuthButtonProps) {
  const [configured, setConfigured] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setConfigured(Boolean(createSupabaseBrowserClient()));
  }, []);

  if (!configured) return null;

  const handleGoogleAuth = async () => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      onError("Authentication service is not configured.");
      return;
    }
    setLoading(true);
    try {
      const safeNext = nextUrl.startsWith("/") && !nextUrl.startsWith("//") ? nextUrl : "/me";
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`,
          queryParams: {
            prompt: "select_account",
          },
        },
      });
      if (error) {
        setLoading(false);
        if (/provider is not enabled/i.test(error.message)) {
          onError(
            "Google sign-in is not enabled in Supabase yet. Enable Google under Authentication → Providers."
          );
        } else {
          onError(error.message);
        }
      }
    } catch {
      setLoading(false);
      onError("Could not start Google sign-in. Please try again.");
    }
  };

  return (
    <div className="space-y-3">
      <div className="relative flex items-center">
        <div className="flex-grow border-t border-[var(--glass-border)]" />
        <span className="px-3 text-[11px] font-mono-data text-[var(--text-muted)]">OR</span>
        <div className="flex-grow border-t border-[var(--glass-border)]" />
      </div>
      <button
        type="button"
        disabled={loading}
        onClick={() => void handleGoogleAuth()}
        className="glass-pill w-full inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold hover:bg-[var(--surface-subtle)] disabled:opacity-60"
      >
        {loading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
            />
          </svg>
        )}
        Continue with Google
      </button>
    </div>
  );
}
