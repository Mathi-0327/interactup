"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, Rocket } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";

export default function StartupLaunchpadPage() {
  const [founder, setFounder] = useState("");
  const [email, setEmail] = useState("");
  const [startupName, setStartupName] = useState("");
  const [city, setCity] = useState("");
  const [stage, setStage] = useState("Idea / MVP Validation");
  const [pitchUrl, setPitchUrl] = useState("");
  const [summary, setSummary] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [refId, setRefId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "startup_pitch",
          applicantName: founder,
          email,
          organization: startupName,
          cityState: city,
          roleTitle: stage,
          pitchUrl,
          summary,
        }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Failed to submit startup.");
      else setRefId(data.application.referenceId);
    } catch {
      setError("Network error.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-12">
      <div className="glass-panel-strong rounded-3xl p-8 sm:p-10 space-y-4">
        <div className="inline-flex items-center gap-2 font-mono-data text-xs text-[var(--accent-primary)]">
          <Rocket className="h-4 w-4" /> STARTUP LAUNCHPAD & CO-FOUNDER MATCHING
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold">
          Turn Ideas Into Tested MVPs
        </h1>
        <p className="text-[var(--text-secondary)] max-w-2xl">
          Weekly accountability check-ins covering MVP Testing, Co-Founder Matchmaking, and
          Venture Pitching—built for student founders across disciplines.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          { title: "MVP Testing Pods", desc: "Get unfiltered user teardowns across 45+ campuses before scaling." },
          { title: "Co-Founder Matchmaking", desc: "Pair Engineering, Design, Finance, and Growth builders cleanly." },
          { title: "Venture Pitching", desc: "Rehearse zero-fluff decks for Startup Summits and ₹1L+ venture tracks." },
        ].map((card) => (
          <GlassCard key={card.title} className="p-6 space-y-2">
            <h2 className="font-display text-xl font-bold">{card.title}</h2>
            <p className="text-sm text-[var(--text-secondary)]">{card.desc}</p>
          </GlassCard>
        ))}
      </div>

      <GlassCard strong interactive={false} className="p-8 max-w-3xl mx-auto space-y-5">
        <h2 className="font-display text-2xl font-bold">Submit Startup Pitch / Co-Founder Brief</h2>
        {refId ? (
          <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-6 space-y-2">
            <div className="flex items-center gap-2 text-[var(--accent-sage)] font-semibold">
              <CheckCircle2 className="h-5 w-5" /> Submission Logged
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              Reference ID: <span className="font-mono-data text-[var(--text-primary)] font-bold">{refId}</span>
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                required
                placeholder="Founder Name *"
                value={founder}
                onChange={(e) => setFounder(e.target.value)}
                className="rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
              />
              <input
                required
                type="email"
                placeholder="Email *"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
              />
              <input
                required
                placeholder="Startup / Project Name *"
                value={startupName}
                onChange={(e) => setStartupName(e.target.value)}
                className="rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
              />
              <input
                required
                placeholder="City *"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
              />
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                className="rounded-xl border border-[var(--glass-border)] input-glass px-3.5 py-2.5 text-sm"
              >
                <option>Idea / MVP Validation</option>
                <option>Looking for Tech / Growth Co-Founder</option>
                <option>Early Revenue / Ready to Pitch</option>
              </select>
              <input
                placeholder="Pitch Deck / Prototype URL (optional)"
                value={pitchUrl}
                onChange={(e) => setPitchUrl(e.target.value)}
                className="rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
              />
            </div>
            <textarea
              required
              rows={4}
              placeholder="Problem, solution, and what support or co-founder skills you need *"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
            />
            {error && <p className="text-xs text-rose-600">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#D95D39] px-5 py-3 text-sm font-semibold text-white"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Submit to Launchpad
            </button>
          </form>
        )}
      </GlassCard>
    </div>
  );
}
