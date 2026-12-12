"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ExternalLink, Loader2, Ticket } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { GlassCard } from "@/components/ui/GlassCard";
import type { EventRegistration, NexusEvent } from "@/lib/types";

export function EventRegisterPanel({
  event,
  existingRegistration,
}: {
  event: NexusEvent;
  existingRegistration: EventRegistration | null;
}) {
  const { user } = useAuth();
  const [motivation, setMotivation] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registration, setRegistration] = useState<EventRegistration | null>(existingRegistration);

  const isClosed = new Date(event.deadlineIso).getTime() < Date.now();
  const isFull = event.capacity !== null && event.registeredCount >= event.capacity;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId: event.id, motivation }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.registration) setRegistration(data.registration);
        setError(data.error || "Could not register.");
      } else {
        setRegistration(data.registration);
      }
    } catch {
      setError("Network error while registering. Please retry.");
    } finally {
      setSubmitting(false);
    }
  };

  if (registration) {
    return (
      <GlassCard strong interactive={false} className="p-6 space-y-4 border-emerald-400/40">
        <div className="flex items-center gap-2 text-[var(--accent-sage)] font-semibold">
          <CheckCircle2 className="h-5 w-5" />
          <span>Registration Confirmed</span>
        </div>
        <div className="rounded-xl bg-[var(--accent-sage-soft)] border border-[#2F7D63]/30 p-4 space-y-1">
          <div className="font-mono-data text-xs text-[var(--text-secondary)]">NEXUS DIGITAL PASS</div>
          <div className="font-mono-data text-xl font-bold text-[var(--accent-sage)] flex items-center gap-2">
            <Ticket className="h-5 w-5" />
            {registration.passCode}
          </div>
          <div className="text-xs text-[var(--text-secondary)]">
            Issued to {registration.userName} ({registration.organization})
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/me"
            className="rounded-xl bg-[#D95D39] px-4 py-2 text-sm font-semibold text-white"
          >
            View in Dashboard
          </Link>
          {event.externalUrl && (
            <a
              href={event.externalUrl}
              target="_blank"
              rel="noreferrer"
              className="glass-pill inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium"
            >
              External Portal <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </GlassCard>
    );
  }

  return (
    <GlassCard strong interactive={false} className="p-6 space-y-4">
      <h2 className="font-display text-xl font-bold">Reserve Your Spot</h2>
      {isClosed ? (
        <div className="rounded-xl border border-rose-400/35 bg-rose-500/10 p-4 text-sm text-rose-700">
          Registration deadline for this event has passed.
        </div>
      ) : isFull ? (
        <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 p-4 text-sm text-[var(--accent-gold)]">
          This event has reached full capacity. Check upcoming sessions on the Events page.
        </div>
      ) : !user ? (
        <div className="space-y-4">
          <p className="text-sm text-[var(--text-secondary)]">
            Sign in with your InteractUp Nexus account (or use the one-click Student demo account on
            the login page) to register and generate your digital pass.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href={`/login?next=/events/${event.slug}`}
              className="rounded-xl bg-[#D95D39] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#C24B28]"
            >
              Sign In to Register
            </Link>
            <Link
              href={`/signup?next=/events/${event.slug}`}
              className="glass-pill rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              Create Free Account
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleRegister} className="space-y-4">
          <div className="text-xs font-mono-data text-[var(--text-secondary)]">
            Registering as <span className="text-[var(--text-primary)]">{user.name}</span> ·{" "}
            {user.organization}
          </div>
          <div>
            <label htmlFor="motivation" className="block text-xs font-medium mb-1.5">
              What do you hope to learn or build? (optional)
            </label>
            <textarea
              id="motivation"
              rows={3}
              maxLength={500}
              value={motivation}
              onChange={(e) => setMotivation(e.target.value)}
              placeholder="e.g. Practicing impromptu delivery or shipping a 3D prototype..."
              className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm focus:border-[#D95D39] focus:outline-none"
            />
          </div>
          {error && <p className="text-xs text-rose-600">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#D95D39] hover:bg-[#C24B28] px-5 py-3 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitting ? "Generating Pass..." : "Confirm Registration"}
          </button>
        </form>
      )}
    </GlassCard>
  );
}
