"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, KeyRound, Loader2 } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [localResetUrl, setLocalResetUrl] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    setLocalResetUrl(null);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send reset link.");
      } else {
        setMessage(data.message);
        if (data.localResetUrl) setLocalResetUrl(data.localResetUrl);
      }
    } catch {
      setError("Network error while sending request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 flex justify-center">
      <GlassCard strong interactive={false} className="w-full max-w-md p-8 space-y-6">
        <div className="space-y-1.5 text-center">
          <div className="mx-auto h-11 w-11 rounded-2xl bg-[var(--accent-primary-soft)] border border-[#D95D39]/30 flex items-center justify-center mb-3">
            <KeyRound className="h-5 w-5 text-[var(--accent-primary)]" />
          </div>
          <h1 className="font-display text-2xl font-bold">Reset Your Password</h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Enter your account email and we will send you a secure reset link.
          </p>
        </div>

        {message ? (
          <div className="rounded-2xl border border-[#2F7D63]/35 bg-[var(--accent-sage-soft)] p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--accent-sage)]">
              <CheckCircle2 className="h-5 w-5" /> Reset Request Processed
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{message}</p>
            {localResetUrl && (
              <Link
                href={localResetUrl}
                className="btn-primary-warm inline-block rounded-full px-4 py-2 text-xs font-semibold"
              >
                Continue to Reset Password
              </Link>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="forgot-email" className="block text-xs font-medium mb-1">
                Email Address
              </label>
              <input
                id="forgot-email"
                required
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@organization.edu"
                className="input-glass w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            {error && <p className="text-xs text-rose-700">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary-warm w-full inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Send Reset Link
            </button>
          </form>
        )}

        <div className="text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}
