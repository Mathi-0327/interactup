"use client";

import React, { useState } from "react";
import { Briefcase, CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { CONTACT_LINKS, LIVE_PROJECT_TRACKS } from "@/lib/data";

const FORMATS = [
  "Pan-India Field Audits (Mystery / Stock / Fixed Asset)",
  "Pan-India Market & Youth Research",
  "Campus Activation & Youth Awareness (45+ Campuses)",
  "Branded Competition / National Case League",
  "Talent Pipeline & Internships",
];

export default function PartnersPage() {
  const [company, setCompany] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [format, setFormat] = useState(FORMATS[0]);
  const [budget, setBudget] = useState("₹50,000 – ₹2,00,000");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [refId, setRefId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "corporate_partnership",
          organization: company,
          contactName,
          email,
          phoneOrWhatsapp: phone,
          topic: format,
          budgetOrCohort: budget,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Could not submit enquiry.");
      else setRefId(data.enquiry.referenceId);
    } catch {
      setError("Network error. Please retry.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-12">
      <div className="glass-panel-strong rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
        <div className="lg:col-span-7 p-8 sm:p-10 space-y-4">
          <div className="inline-flex items-center gap-2 font-mono-data text-xs text-[var(--accent-primary)]">
            <Briefcase className="h-4 w-4" /> CORPORATE COLLABORATIONS &amp; LIVE EXECUTION
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold">
            Partner With InteractUp Across 45+ Cities
          </h1>
          <p className="text-[var(--text-secondary)] max-w-2xl">
            Run agile Mystery/Stock/Fixed Asset audits, youth consumer research, campus brand
            activations, or sponsored national competitions with verified student squads.
          </p>
        </div>
        <div className="lg:col-span-5 h-56 lg:h-full">
          <img
            src="/media/live-audit.jpg"
            alt="Corporate live projects and field audit teams"
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-display text-2xl font-bold">Execution Formats</h2>
          {LIVE_PROJECT_TRACKS.map((t) => (
            <GlassCard key={t.id} className="p-5 space-y-1">
              <div className="font-mono-data text-[11px] text-[var(--accent-primary)]">{t.tag}</div>
              <div className="font-display text-lg font-bold">{t.title}</div>
              <div className="text-xs text-[var(--text-secondary)]">{t.summary}</div>
            </GlassCard>
          ))}
        </div>

        <GlassCard strong interactive={false} className="lg:col-span-7 p-8 space-y-5">
          <div>
            <div className="font-mono-data text-xs text-[var(--accent-primary)]">CORPORATE BRIEF</div>
            <h2 className="font-display text-2xl font-bold mt-1">Start a Partnership Enquiry</h2>
          </div>

          {refId ? (
            <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-6 space-y-3">
              <div className="flex items-center gap-2 text-[var(--accent-sage)] font-semibold">
                <CheckCircle2 className="h-5 w-5" /> Partnership Enquiry Logged
              </div>
              <p className="text-sm text-[var(--text-secondary)]">
                Reference ID: <span className="font-mono-data text-[var(--text-primary)] font-bold">{refId}</span>.
                Our Corporate & Live Projects team will respond with an execution plan for{" "}
                <strong>{company}</strong>.
              </p>
              <a
                href={`${CONTACT_LINKS.whatsappDirect}?text=${encodeURIComponent(
                  `Hi InteractUp Team, we submitted Corporate Partnership Enquiry ${refId} from ${company} (${format}).`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950"
              >
                <MessageCircle className="h-4 w-4" /> Connect on WhatsApp
              </a>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Company / Organization *</label>
                  <input
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Contact Person *</label>
                  <input
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Work Email *</label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Phone / WhatsApp</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Collaboration Track</label>
                  <select
                    value={format}
                    onChange={(e) => setFormat(e.target.value)}
                    className="w-full rounded-xl border border-[var(--glass-border)] input-glass px-3.5 py-2.5 text-sm"
                  >
                    {FORMATS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Estimated Budget Range</label>
                  <input
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Scope & City Requirements *</label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe target cities, store/campus count, timeline, or deliverables..."
                  className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
                />
              </div>
              {error && <p className="text-xs text-rose-600">{error}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#D95D39] px-5 py-3 text-sm font-semibold text-white hover:bg-[#C24B28] disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit Partnership Brief
              </button>
            </form>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
