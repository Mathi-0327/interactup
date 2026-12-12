"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { useAuth } from "@/components/providers/AuthProvider";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/me";
  const callbackErr = searchParams.get("error");
  const { refresh } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    callbackErr === "verification_failed"
      ? "Verification link was invalid or expired. Please sign in or request a new link."
      : null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
      } else {
        await refresh();
        if (data.user?.role === "admin" && nextUrl === "/me") {
          router.push("/admin");
        } else {
          router.push(nextUrl);
        }
      }
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextUrl)}`,
      },
    });
  };

  const hasSupabaseBrowser = Boolean(createSupabaseBrowserClient());

  return (
    <GlassCard strong interactive={false} className="w-full max-w-md p-8 space-y-6">
      <div className="space-y-1.5 text-center">
        <div className="mx-auto h-11 w-11 rounded-2xl bg-[var(--accent-primary-soft)] border border-[#D95D39]/30 flex items-center justify-center mb-3">
          <Lock className="h-5 w-5 text-[var(--accent-primary)]" />
        </div>
        <h1 className="font-display text-2xl font-bold">Sign in to InteractUp</h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Access your event passes, speaking history, and portfolio.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="login-email" className="block text-xs font-medium mb-1">
            Email Address
          </label>
          <input
            id="login-email"
            required
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@organization.edu"
            className="input-glass w-full rounded-xl px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1">
            <label htmlFor="login-password" className="block text-xs font-medium">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              required
              type={showPass ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="input-glass w-full rounded-xl px-3.5 py-2.5 pr-10 text-sm"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              aria-label={showPass ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-primary-warm w-full inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Sign In
        </button>
      </form>

      {hasSupabaseBrowser && (
        <div className="space-y-3">
          <div className="relative flex items-center">
            <div className="flex-grow border-t border-[var(--glass-border)]" />
            <span className="px-3 text-[11px] font-mono-data text-[var(--text-muted)]">OR</span>
            <div className="flex-grow border-t border-[var(--glass-border)]" />
          </div>
          <button
            type="button"
            onClick={() => void handleGoogleLogin()}
            className="glass-pill w-full rounded-full px-4 py-2.5 text-xs font-semibold hover:bg-[var(--surface-subtle)]"
          >
            Continue with Google
          </button>
        </div>
      )}

      <p className="text-center text-xs text-[var(--text-secondary)]">
        New to InteractUp?{" "}
        <Link
          href={`/signup?next=${encodeURIComponent(nextUrl)}`}
          className="font-semibold text-[var(--accent-primary)] hover:underline"
        >
          Create an account
        </Link>
      </p>
    </GlassCard>
  );
}

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 flex justify-center">
      <Suspense fallback={<div className="text-sm">Loading sign in...</div>}>
        <LoginFormInner />
      </Suspense>
    </div>
  );
}
