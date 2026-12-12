"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { Award, CheckCircle2, Loader2, Shield, Users } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { COMMITTEE_MEMBERS, COMMITTEE_PRIVILEGES } from "@/lib/data";

const OrbitalCommitteeScene = dynamic(
  () => import("@/components/three/OrbitalCommitteeScene").then((m) => m.OrbitalCommitteeScene),
  { ssr: false }
);

export default function CommitteePage() {
  const [selectedName, setSelectedName] = useState(COMMITTEE_MEMBERS[0].name);
  const [vName, setVName] = useState("");
  const [vEmail, setVEmail] = useState("");
  const [vCollege, setVCollege] = useState("");
  const [vCity, setVCity] = useState("");
  const [vInterest, setVInterest] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [refId, setRefId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const activeMember =
    COMMITTEE_MEMBERS.find((m) => m.name === selectedName) ?? COMMITTEE_MEMBERS[0];

  const handleVolunteer = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "volunteer_committee",
          applicantName: vName,
          email: vEmail,
          organization: vCollege,
          cityState: vCity,
          roleTitle: "NGO Volunteer / Core Committee Nominee",
          summary: vInterest,
        }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Could not submit volunteer request.");
      else setRefId(data.application.referenceId);
    } catch {
      setError("Network error. Please retry.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-14">
      <div className="glass-panel-strong rounded-3xl p-8 sm:p-10 space-y-3">
        <div className="inline-flex items-center gap-2 font-mono-data text-xs text-[var(--accent-primary)]">
          <Users className="h-4 w-4" /> TENURE 2026–2027
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold">
          National Core Committee
        </h1>
        <p className="text-[var(--text-secondary)] max-w-2xl">
          Student leaders and coordinators driving InteractUp chapters, debates, and pan-India operations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7">
          <OrbitalCommitteeScene selectedName={selectedName} onSelect={setSelectedName} />
        </div>
        <GlassCard strong interactive={false} className="lg:col-span-5 p-7 space-y-4">
          <div className="font-mono-data text-xs text-[var(--accent-primary)]">COMMITTEE MEMBER</div>
          <h2 className="font-display text-3xl font-bold">{activeMember.name}</h2>
          <div className="inline-block rounded-full bg-[var(--accent-primary-soft)] border border-[#D95D39]/30 px-3 py-1 text-xs font-semibold text-[var(--accent-primary)]">
            {activeMember.role}
          </div>
          <p className="text-sm text-[var(--text-secondary)]">
            Focus Area: <strong className="text-[var(--text-primary)]">{activeMember.focus}</strong>
          </p>
        </GlassCard>
      </div>

      {/* Accessible 3D-Tilt Roster Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {COMMITTEE_MEMBERS.map((m) => {
          const active = m.name === selectedName;
          return (
            <button
              key={m.name}
              type="button"
              onClick={() => setSelectedName(m.name)}
              className="text-left block"
            >
              <GlassCard
                strong={active}
                className={`p-5 h-full transition ${
                  active ? "border-[#D95D39]/55 bg-[var(--accent-primary-soft)]" : ""
                }`}
              >
                <div className="font-mono-data text-[11px] text-[var(--accent-primary)]">{m.role}</div>
                <div className="font-display text-lg font-bold mt-1">{m.name}</div>
                <div className="text-xs text-[var(--text-secondary)] mt-1">{m.focus}</div>
              </GlassCard>
            </button>
          );
        })}
      </div>

      {/* Benefits Charter */}
      <section id="benefits" className="space-y-6 pt-4">
        <div className="flex items-center gap-2 font-mono-data text-xs text-[var(--accent-gold)]">
          <Award className="h-4 w-4" /> EXECUTIVE & VOLUNTEER PRIVILEGE CHARTER
        </div>
        <h2 className="font-display text-3xl font-bold">Benefits of National Core Committee</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {COMMITTEE_PRIVILEGES.map((p) => (
            <GlassCard key={p.title} className="p-6 space-y-2">
              <Shield className="h-5 w-5 text-[var(--accent-primary)]" />
              <h3 className="font-display text-lg font-bold">{p.title}</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{p.desc}</p>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* Volunteer Form */}
      <GlassCard strong interactive={false} className="p-8 max-w-3xl mx-auto space-y-5">
        <h2 className="font-display text-2xl font-bold">
          Volunteer for InteractUp Social & Core Committee Pathway
        </h2>
        {refId ? (
          <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-5 text-sm space-y-2">
            <div className="flex items-center gap-2 text-[var(--accent-sage)] font-semibold">
              <CheckCircle2 className="h-5 w-5" /> Volunteering Nomination Logged
            </div>
            <p className="text-[var(--text-secondary)]">
              Reference ID: <span className="font-mono-data text-[var(--text-primary)] font-bold">{refId}</span>
            </p>
          </div>
        ) : (
          <form onSubmit={handleVolunteer} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                required
                placeholder="Full Name *"
                value={vName}
                onChange={(e) => setVName(e.target.value)}
                className="rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
              />
              <input
                required
                type="email"
                placeholder="Email *"
                value={vEmail}
                onChange={(e) => setVEmail(e.target.value)}
                className="rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
              />
              <input
                required
                placeholder="College / Organization *"
                value={vCollege}
                onChange={(e) => setVCollege(e.target.value)}
                className="rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
              />
              <input
                required
                placeholder="City & State *"
                value={vCity}
                onChange={(e) => setVCity(e.target.value)}
                className="rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
              />
            </div>
            <textarea
              required
              rows={3}
              placeholder="Which vertical excites you (Speaking, Live Projects, School Outreach, Ops)?"
              value={vInterest}
              onChange={(e) => setVInterest(e.target.value)}
              className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
            />
            {error && <p className="text-xs text-rose-600">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#D95D39] px-5 py-3 text-sm font-semibold text-white"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Apply to Volunteer
            </button>
          </form>
        )}
      </GlassCard>
    </div>
  );
}
