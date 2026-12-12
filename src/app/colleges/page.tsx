"use client";

import React, { useState } from "react";
import { CheckCircle2, GraduationCap, Loader2, MessageCircle } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { CampusPulseExplorer } from "@/components/ui/CampusPulseExplorer";
import { COLLEGE_BENEFITS, CONTACT_LINKS } from "@/lib/data";

export default function CollegesPage() {
  const [collegeName, setCollegeName] = useState("");
  const [cityState, setCityState] = useState("");
  const [applicantName, setApplicantName] = useState("");
  const [roleTitle, setRoleTitle] = useState("Student Lead");
  const [email, setEmail] = useState("");
  const [teamSize, setTeamSize] = useState("15-25 core members");
  const [summary, setSummary] = useState("");
  const [consent, setConsent] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [refId, setRefId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) {
      setError("Please confirm permission to store your application details.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "college_chapter",
          applicantName,
          email,
          organization: collegeName,
          cityState,
          roleTitle,
          teamSize,
          summary,
        }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Could not submit application.");
      else setRefId(data.application.referenceId);
    } catch {
      setError("Network error. Please retry.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-14">
      <section className="glass-panel-strong rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
        <div className="lg:col-span-7 p-8 sm:p-10 space-y-4">
          <div className="inline-flex items-center gap-2 font-mono-data text-xs text-[var(--accent-primary)]">
            <GraduationCap className="h-4 w-4" /> 45+ CAMPUSES &amp; CHAPTERS
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold">
            Launch an Official InteractUp College Chapter
          </h1>
          <p className="text-[var(--text-secondary)] max-w-2xl">
            Bring structured public speaking, live corporate projects, R&amp;D integration, internships,
            and New Delhi University Immersion pathways directly to your campus.
          </p>
        </div>
        <div className="lg:col-span-5 h-56 lg:h-full relative">
          <img
            src="/media/campus-auditorium.jpg"
            alt="University auditorium chapter program"
            className="h-full w-full object-cover"
          />
        </div>
      </section>

      {/* Interactive Campus Pulse Explorer */}
      <section className="space-y-6">
        <h2 className="font-display text-2xl sm:text-3xl font-bold">
          45+ Campuses &amp; Regional Chapters Pulse
        </h2>
        <CampusPulseExplorer />
      </section>

      {/* 7 Benefits Grid */}
      <section className="space-y-6">
        <h2 className="font-display text-2xl sm:text-3xl font-bold">7 Official Chapter Benefits</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {COLLEGE_BENEFITS.map((b) => (
            <GlassCard key={b.number} className="p-6 space-y-2">
              <div className="flex items-center justify-between font-mono-data text-xs">
                <span className="text-[var(--accent-primary)]">{b.number}</span>
                <span className="text-[var(--accent-primary)]">{b.tag}</span>
              </div>
              <h3 className="font-display text-lg font-bold">{b.title}</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{b.description}</p>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* Application Form */}
      <section id="apply">
        <GlassCard strong interactive={false} className="p-8 sm:p-10 max-w-3xl mx-auto space-y-6">
          <div>
            <div className="font-mono-data text-xs text-[var(--accent-primary)]">CHAPTER APPLICATION</div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              Apply to Start a Campus Chapter
            </h2>
          </div>

          {refId ? (
            <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-6 space-y-3">
              <div className="flex items-center gap-2 text-[var(--accent-sage)] font-semibold">
                <CheckCircle2 className="h-5 w-5" /> Chapter Application Submitted
              </div>
              <p className="text-sm text-[var(--text-secondary)]">
                Reference ID: <span className="font-mono-data text-[var(--text-primary)] font-bold">{refId}</span>.
                Our Campus Expansion Committee will review your chapter details for{" "}
                <strong>{collegeName}</strong>.
              </p>
              <a
                href={`${CONTACT_LINKS.whatsappDirect}?text=${encodeURIComponent(
                  `Hi InteractUp, we submitted Campus Chapter Application ${refId} for ${collegeName} (${cityState}).`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950"
              >
                <MessageCircle className="h-4 w-4" /> Share on WhatsApp
              </a>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">College / University Name *</label>
                  <input
                    required
                    value={collegeName}
                    onChange={(e) => setCollegeName(e.target.value)}
                    placeholder="e.g. NIT Trichy"
                    className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">City & State *</label>
                  <input
                    required
                    value={cityState}
                    onChange={(e) => setCityState(e.target.value)}
                    placeholder="e.g. Tiruchirappalli, TN"
                    className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Your Name *</label>
                  <input
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Official Email *</label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Your Role *</label>
                  <select
                    value={roleTitle}
                    onChange={(e) => setRoleTitle(e.target.value)}
                    className="w-full rounded-xl border border-[var(--glass-border)] input-glass px-3.5 py-2.5 text-sm"
                  >
                    <option>Student Lead</option>
                    <option>Placement / Club Coordinator</option>
                    <option>Faculty Advisor / Dean</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Estimated Core Team Size</label>
                  <input
                    value={teamSize}
                    onChange={(e) => setTeamSize(e.target.value)}
                    className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Why launch InteractUp on your campus? *
                </label>
                <textarea
                  required
                  rows={4}
                  maxLength={1000}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Share student community goals, preferred formats (debates, live projects, immersion)..."
                  className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="accent-[#D95D39]"
                />
                I consent to InteractUp storing this chapter application for review.
              </label>

              {error && <p className="text-xs text-rose-600">{error}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#D95D39] px-5 py-3 text-sm font-semibold text-white hover:bg-[#C24B28] disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit Chapter Application
              </button>
            </form>
          )}
        </GlassCard>
      </section>
    </div>
  );
}
