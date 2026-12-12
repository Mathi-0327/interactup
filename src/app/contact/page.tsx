"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, MessageCircle, Send } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { CONTACT_LINKS, HOME_FAQS } from "@/lib/data";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [org, setOrg] = useState("");
  const [topic, setTopic] = useState("General Community / Mind Nutrients Invite");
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
          kind: "contact_support",
          organization: org || "Individual Member",
          contactName: name,
          email,
          topic,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Could not send message.");
      else setRefId(data.enquiry.referenceId);
    } catch {
      setError("Network error.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-12">
      <div className="glass-panel-strong rounded-3xl p-8 sm:p-10 space-y-3">
        <div className="font-mono-data text-xs text-[var(--accent-primary)]">CONTACT & SUPPORT DESK</div>
        <h1 className="font-display text-4xl font-bold">Reach InteractUp</h1>
        <p className="text-[var(--text-secondary)]">
          Send a message directly into our tracked queue, or connect via official WhatsApp,
          LinkedIn, and Instagram.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <GlassCard strong interactive={false} className="lg:col-span-7 p-8 space-y-5">
          <h2 className="font-display text-2xl font-bold">Send a Message</h2>
          {refId ? (
            <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-6 space-y-2">
              <div className="flex items-center gap-2 text-[var(--accent-sage)] font-semibold">
                <CheckCircle2 className="h-5 w-5" /> Message Received
              </div>
              <p className="text-sm text-[var(--text-secondary)]">
                Ticket Reference: <span className="font-mono-data text-[var(--text-primary)] font-bold">{refId}</span>
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  required
                  placeholder="Your Name *"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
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
              </div>
              <input
                placeholder="College / Company (optional)"
                value={org}
                onChange={(e) => setOrg(e.target.value)}
                className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
              />
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full rounded-xl border border-[var(--glass-border)] input-glass px-3.5 py-2.5 text-sm"
              >
                <option>General Community / Mind Nutrients Invite</option>
                <option>Fluency Chapters & Speaker Studio</option>
                <option>College Chapter / Immersion Query</option>
                <option>Corporate Live Projects</option>
              </select>
              <textarea
                required
                rows={4}
                placeholder="How can we help?"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
              />
              {error && <p className="text-xs text-rose-600">{error}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-[#D95D39] px-5 py-3 text-sm font-semibold text-white"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                Submit Support Message
              </button>
            </form>
          )}
        </GlassCard>

        <div className="lg:col-span-5 space-y-4">
          <GlassCard interactive={false} className="p-6 space-y-3">
            <h2 className="font-display text-xl font-bold">Direct Channels</h2>
            <a
              href={CONTACT_LINKS.whatsappDirect}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded-xl bg-[var(--accent-sage-soft)] border border-[#2F7D63]/30 px-4 py-3 text-sm font-semibold text-[var(--accent-sage)]"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp {CONTACT_LINKS.whatsappNumber}
            </a>
            <div className="flex gap-3 text-sm pt-1">
              <a href={CONTACT_LINKS.linkedin} target="_blank" rel="noreferrer" className="glass-pill rounded-xl px-4 py-2">
                LinkedIn ↗
              </a>
              <a href={CONTACT_LINKS.instagram} target="_blank" rel="noreferrer" className="glass-pill rounded-xl px-4 py-2">
                Instagram ↗
              </a>
            </div>
          </GlassCard>

          <GlassCard interactive={false} className="p-6 space-y-3">
            <h2 className="font-display text-xl font-bold">Quick FAQ</h2>
            {HOME_FAQS.map((f) => (
              <div key={f.q} className="border-t border-[var(--glass-border)] pt-3 first:border-0 first:pt-0">
                <div className="text-sm font-semibold">{f.q}</div>
                <div className="text-xs text-[var(--text-secondary)] mt-1">{f.a}</div>
              </div>
            ))}
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
