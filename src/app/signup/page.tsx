"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, UserPlus } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { GoogleOAuthButton } from "@/components/auth/GoogleOAuthButton";
import { useAuth } from "@/components/providers/AuthProvider";

function SignupFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/me";
  const { refresh } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [persona, setPersona] = useState<"student" | "college" | "company" | "explorer">("student");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verifyNotice, setVerifyNotice] = useState<string | null>(null);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setVerifyNotice(null);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, organization, persona, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create account.");
      } else if (data.requiresEmailVerification) {
        setVerifyNotice(data.message);
      } else {
        await refresh();
        router.push(nextUrl);
      }
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassCard strong interactive={false} className="w-full max-w-md p-8 space-y-6">
      <div className="space-y-1.5 text-center">
        <div className="mx-auto h-11 w-11 rounded-2xl bg-[var(--accent-primary-soft)] border border-[#D95D39]/30 flex items-center justify-center mb-3">
          <UserPlus className="h-5 w-5 text-[var(--accent-primary)]" />
        </div>
        <h1 className="font-display text-2xl font-bold">Create Your InteractUp Account</h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Free membership · Track event passes, streaks, and speaking progress.
        </p>
      </div>

      {verifyNotice ? (
        <div className="rounded-2xl border border-[#2F7D63]/35 bg-[var(--accent-sage-soft)] p-6 space-y-3 text-center">
          <CheckCircle2 className="h-8 w-8 text-[var(--accent-sage)] mx-auto" />
          <h2 className="font-display text-lg font-bold">Verify Your Email</h2>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{verifyNotice}</p>
          <Link
            href="/login"
            className="btn-primary-warm inline-block rounded-full px-5 py-2.5 text-xs font-semibold"
          >
            Return to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSignup} className="space-y-4">
          <input
            required
            placeholder="Full Name *"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-glass w-full rounded-xl px-3.5 py-2.5 text-sm"
          />
          <input
            required
            type="email"
            placeholder="Email Address *"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-glass w-full rounded-xl px-3.5 py-2.5 text-sm"
          />
          <input
            required
            placeholder="College / Organization *"
            autoComplete="organization"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            className="input-glass w-full rounded-xl px-3.5 py-2.5 text-sm"
          />
          <select
            value={persona}
            onChange={(e) => setPersona(e.target.value as typeof persona)}
            className="input-glass w-full rounded-xl px-3.5 py-2.5 text-sm"
          >
            <option value="student">Student / Young Professional</option>
            <option value="college">College / Faculty</option>
            <option value="company">Company / Partner</option>
          </select>
          <input
            required
            type="password"
            minLength={6}
            autoComplete="new-password"
            placeholder="Password (min 6 characters) *"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-glass w-full rounded-xl px-3.5 py-2.5 text-sm"
          />
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700">
              {error}
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary-warm w-full inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Create Account
          </button>
        </form>
      )}

      {!verifyNotice && <GoogleOAuthButton nextUrl={nextUrl} onError={setError} />}

      <p className="text-center text-xs text-[var(--text-secondary)]">
        Already have an account?{" "}
        <Link
          href={`/login?next=${encodeURIComponent(nextUrl)}`}
          className="font-semibold text-[var(--accent-primary)] hover:underline"
        >
          Sign in
        </Link>
      </p>
    </GlassCard>
  );
}

export default function SignupPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 flex justify-center">
      <Suspense fallback={<div className="text-sm">Loading signup...</div>}>
        <SignupFormInner />
      </Suspense>
    </div>
  );
}
