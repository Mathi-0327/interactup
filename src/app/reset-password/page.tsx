"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, KeyRound, Loader2 } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";

function ResetPasswordInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || undefined;

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, token }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not update password.");
      } else {
        setDone(true);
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
          <KeyRound className="h-5 w-5 text-[var(--accent-primary)]" />
        </div>
        <h1 className="font-display text-2xl font-bold">Choose a New Password</h1>
      </div>

      {done ? (
        <div className="rounded-2xl border border-[#2F7D63]/35 bg-[var(--accent-sage-soft)] p-5 text-center space-y-3">
          <CheckCircle2 className="h-7 w-7 text-[var(--accent-sage)] mx-auto" />
          <p className="text-sm font-medium">Your password has been updated.</p>
          <Link
            href="/login"
            className="btn-primary-warm inline-block rounded-full px-5 py-2.5 text-xs font-semibold"
          >
            Sign In Now
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            required
            type="password"
            minLength={6}
            placeholder="New password (min 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-glass w-full rounded-xl px-3.5 py-2.5 text-sm"
          />
          <input
            required
            type="password"
            minLength={6}
            placeholder="Confirm new password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="input-glass w-full rounded-xl px-3.5 py-2.5 text-sm"
          />
          {error && <p className="text-xs text-rose-700">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary-warm w-full inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Update Password
          </button>
        </form>
      )}
    </GlassCard>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 flex justify-center">
      <Suspense fallback={<div className="text-sm">Loading reset form...</div>}>
        <ResetPasswordInner />
      </Suspense>
    </div>
  );
}
