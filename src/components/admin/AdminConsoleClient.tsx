"use client";

import React, { useEffect, useState } from "react";
import { Download, Plus, Shield, Trash2 } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import type {
  ApplicationRecord,
  AuditLogEntry,
  EnquiryRecord,
  EventRegistration,
  NexusEvent,
  StatItem,
} from "@/lib/types";

interface AdminProps {
  initialEvents: NexusEvent[];
  initialRegistrations: EventRegistration[];
  initialApplications: ApplicationRecord[];
  initialEnquiries: EnquiryRecord[];
  initialStats: { asOf: string; immersionRatePerDay: number; items: StatItem[] };
  initialAudit: AuditLogEntry[];
}

export function AdminConsoleClient({
  initialEvents,
  initialRegistrations,
  initialApplications,
  initialEnquiries,
  initialStats,
  initialAudit,
}: AdminProps) {
  const [tab, setTab] = useState<"events" | "applications" | "enquiries" | "stats" | "audit">("events");
  const [events, setEvents] = useState(initialEvents);
  const [applications, setApplications] = useState(initialApplications);
  const [enquiries, setEnquiries] = useState(initialEnquiries);
  const [stats, setStats] = useState(initialStats);
  const [audit, setAudit] = useState(initialAudit);

  // Create event form
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<NexusEvent["category"]>("Debate & Speaking");
  const [mode, setMode] = useState<NexusEvent["mode"]>("Online");
  const [dateLabel, setDateLabel] = useState("Feb 10, 2027");
  const [venue, setVenue] = useState("InteractUp Live Arena");
  const [prize, setPrize] = useState("Verified Certificate + Streak Boost");
  const [summary, setSummary] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const syncLatest = async () => {
      try {
        const [evRes, appRes, enqRes, audRes] = await Promise.all([
          fetch("/api/events?all=1", { cache: "no-store" }),
          fetch("/api/applications", { cache: "no-store" }),
          fetch("/api/enquiries", { cache: "no-store" }),
          fetch("/api/admin/audit", { cache: "no-store" }),
        ]);
        if (!active) return;
        if (evRes.ok) setEvents((await evRes.json()).events);
        if (appRes.ok) setApplications((await appRes.json()).applications);
        if (enqRes.ok) setEnquiries((await enqRes.json()).enquiries);
        if (audRes.ok) setAudit((await audRes.json()).auditLog);
      } catch {}
    };
    void syncLatest();
    return () => {
      active = false;
    };
  }, []);

  const refreshAudit = async () => {
    const res = await fetch("/api/admin/audit");
    if (res.ok) {
      const data = await res.json();
      setAudit(data.auditLog);
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        category,
        mode,
        status: "published",
        dateLabel,
        isoDate: "2027-02-10T12:00:00Z",
        deadlineIso: "2027-02-09T23:59:00Z",
        venue,
        prizeOrReward: prize,
        capacity: 150,
        summary,
        eligibility: "Open to all members",
        featured: true,
        tags: [category],
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setEvents((prev) => [data.event, ...prev]);
      setTitle("");
      setSummary("");
      setFeedback(`Published "${data.event.title}" to /events.`);
      await refreshAudit();
    }
  };

  const toggleEventStatus = async (evt: NexusEvent, nextStatus: NexusEvent["status"]) => {
    const res = await fetch(`/api/events/${evt.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      const data = await res.json();
      setEvents((prev) => prev.map((e) => (e.id === evt.id ? data.event : e)));
      await refreshAudit();
    }
  };

  const deleteEvent = async (id: string) => {
    const res = await fetch(`/api/events/${id}`, { method: "DELETE" });
    if (res.ok) {
      setEvents((prev) => prev.filter((e) => e.id !== id));
      await refreshAudit();
    }
  };

  const updateAppStatus = async (id: string, status: ApplicationRecord["status"]) => {
    const res = await fetch("/api/applications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      const data = await res.json();
      setApplications((prev) => prev.map((a) => (a.id === id ? data.application : a)));
      await refreshAudit();
    }
  };

  const updateEnqStatus = async (id: string, status: EnquiryRecord["status"]) => {
    const res = await fetch("/api/enquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      const data = await res.json();
      setEnquiries((prev) => prev.map((q) => (q.id === id ? data.enquiry : q)));
      await refreshAudit();
    }
  };

  const saveStats = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/stats", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(stats),
    });
    if (res.ok) {
      setFeedback("Updated ecosystem stats & Immersion daily rate.");
      await refreshAudit();
    }
  };

  const exportRegistrationsCsv = () => {
    const header = "PassCode,Event,Name,Email,Organization,CreatedAt\n";
    const rows = initialRegistrations
      .map(
        (r) =>
          `"${r.passCode}","${r.eventTitle.replace(/"/g, '""')}","${r.userName}","${r.userEmail}","${r.organization}","${r.createdAt}"`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "interactup-registrations.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-8">
      <div className="glass-panel-strong rounded-3xl p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 font-mono-data text-xs text-[var(--accent-gold)]">
            <Shield className="h-4 w-4" /> PROTECTED ADMIN CONSOLE · RBAC VERIFIED
          </div>
          <h1 className="font-display text-3xl font-bold mt-1">InteractUp Operations Hub</h1>
        </div>
        <button
          type="button"
          onClick={exportRegistrationsCsv}
          className="glass-pill inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold hover:bg-[var(--surface-subtle)]"
        >
          <Download className="h-4 w-4 text-[var(--accent-primary)]" /> Export Registrations CSV ({initialRegistrations.length})
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "events", label: `Events (${events.length})` },
          { id: "applications", label: `Applications (${applications.length})` },
          { id: "enquiries", label: `Enquiries (${enquiries.length})` },
          { id: "stats", label: "Stats & Pricing" },
          { id: "audit", label: `Audit Log (${audit.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold ${
              tab === t.id ? "bg-[#D95D39] text-white" : "glass-pill text-[var(--text-secondary)]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-4 py-3 text-xs text-[var(--accent-sage)]">
          {feedback}
        </div>
      )}

      {tab === "events" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <GlassCard strong interactive={false} className="lg:col-span-5 p-6 space-y-4 h-fit">
            <h2 className="font-display text-xl font-bold flex items-center gap-2">
              <Plus className="h-4 w-4 text-[var(--accent-primary)]" /> Publish New Event
            </h2>
            <form onSubmit={handleCreateEvent} className="space-y-3">
              <input
                required
                placeholder="Event Title *"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as NexusEvent["category"])}
                  className="rounded-xl border border-[var(--glass-border)] input-glass px-3 py-2 text-xs"
                >
                  <option>Debate & Speaking</option>
                  <option>Hackathon</option>
                  <option>Case & Finance</option>
                  <option>Wellness & Circle</option>
                  <option>Workshop</option>
                  <option>Showcase</option>
                </select>
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value as NexusEvent["mode"])}
                  className="rounded-xl border border-[var(--glass-border)] input-glass px-3 py-2 text-xs"
                >
                  <option>Online</option>
                  <option>Hybrid</option>
                  <option>In-Person</option>
                </select>
              </div>
              <input
                required
                placeholder="Date Label"
                value={dateLabel}
                onChange={(e) => setDateLabel(e.target.value)}
                className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Venue"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3 py-2 text-sm"
              />
              <input
                placeholder="Prize / Reward"
                value={prize}
                onChange={(e) => setPrize(e.target.value)}
                className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3 py-2 text-sm"
              />
              <textarea
                required
                rows={3}
                placeholder="Summary *"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#D95D39] px-4 py-2.5 text-sm font-semibold text-white"
              >
                Publish Live Event
              </button>
            </form>
          </GlassCard>

          <div className="lg:col-span-7 space-y-3">
            {events.map((evt) => (
              <GlassCard key={evt.id} interactive={false} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="font-mono-data text-[11px] text-[var(--accent-primary)]">
                    {evt.category} · {evt.status.toUpperCase()} · {evt.registeredCount} reg
                  </div>
                  <div className="font-display font-bold">{evt.title}</div>
                  <div className="text-xs text-[var(--text-secondary)]">{evt.dateLabel}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={evt.status}
                    onChange={(e) => void toggleEventStatus(evt, e.target.value as NexusEvent["status"])}
                    className="rounded-lg border border-[var(--glass-border)] input-glass px-2.5 py-1.5 text-xs"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => void deleteEvent(evt.id)}
                    aria-label={`Delete ${evt.title}`}
                    className="rounded-lg border border-rose-400/30 p-2 text-rose-600 hover:bg-rose-500/15"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {tab === "applications" && (
        <div className="space-y-3">
          {applications.map((a) => (
            <GlassCard key={a.id} interactive={false} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="font-mono-data text-xs text-[var(--accent-primary)]">
                  {a.referenceId} · {a.kind.replace("_", " ").toUpperCase()}
                </div>
                <div className="font-display font-bold">
                  {a.organization} — {a.applicantName} ({a.roleTitle})
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {a.email} · {a.cityState}
                </div>
                <p className="text-xs text-[var(--text-secondary)] max-w-3xl">{a.summary}</p>
              </div>
              <select
                value={a.status}
                onChange={(e) => void updateAppStatus(a.id, e.target.value as ApplicationRecord["status"])}
                className="rounded-xl border border-[var(--glass-border)] input-glass px-3 py-2 text-xs shrink-0"
              >
                <option value="submitted">Submitted</option>
                <option value="reviewing">Reviewing</option>
                <option value="approved">Approved</option>
                <option value="declined">Declined</option>
              </select>
            </GlassCard>
          ))}
        </div>
      )}

      {tab === "enquiries" && (
        <div className="space-y-3">
          {enquiries.map((q) => (
            <GlassCard key={q.id} interactive={false} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="font-mono-data text-xs text-[var(--accent-primary)]">
                  {q.referenceId} · {q.kind.replace("_", " ").toUpperCase()}
                </div>
                <div className="font-display font-bold">
                  {q.organization} — {q.contactName}
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {q.email} {q.estimatedTotal ? `· ${q.estimatedTotal}` : ""}
                </div>
                <div className="text-xs text-[var(--accent-primary)]">{q.topic}</div>
                <p className="text-xs text-[var(--text-secondary)] max-w-3xl">{q.message}</p>
              </div>
              <select
                value={q.status}
                onChange={(e) => void updateEnqStatus(q.id, e.target.value as EnquiryRecord["status"])}
                className="rounded-xl border border-[var(--glass-border)] input-glass px-3 py-2 text-xs shrink-0"
              >
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="proposal_sent">Proposal Sent</option>
                <option value="closed">Closed</option>
              </select>
            </GlassCard>
          ))}
        </div>
      )}

      {tab === "stats" && (
        <GlassCard strong interactive={false} className="p-6 max-w-2xl space-y-4">
          <h2 className="font-display text-xl font-bold">Edit Verified Stats & Immersion Rate</h2>
          <form onSubmit={saveStats} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Snapshot As Of Date</label>
                <input
                  value={stats.asOf}
                  onChange={(e) => setStats({ ...stats, asOf: e.target.value })}
                  className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Immersion Rate (INR/Student/Day)</label>
                <input
                  type="number"
                  value={stats.immersionRatePerDay}
                  onChange={(e) =>
                    setStats({ ...stats, immersionRatePerDay: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3 py-2 text-sm"
                />
              </div>
            </div>
            {stats.items.map((item, idx) => (
              <div key={item.id} className="grid grid-cols-3 gap-2">
                <input
                  value={item.label}
                  onChange={(e) => {
                    const next = [...stats.items];
                    next[idx] = { ...item, label: e.target.value };
                    setStats({ ...stats, items: next });
                  }}
                  className="rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3 py-2 text-xs"
                />
                <input
                  value={item.value}
                  onChange={(e) => {
                    const next = [...stats.items];
                    next[idx] = { ...item, value: e.target.value };
                    setStats({ ...stats, items: next });
                  }}
                  className="rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3 py-2 text-xs font-mono-data"
                />
                <input
                  value={item.note}
                  onChange={(e) => {
                    const next = [...stats.items];
                    next[idx] = { ...item, note: e.target.value };
                    setStats({ ...stats, items: next });
                  }}
                  className="rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3 py-2 text-xs"
                />
              </div>
            ))}
            <button
              type="submit"
              className="rounded-xl bg-[#D95D39] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Save Ecosystem Config
            </button>
          </form>
        </GlassCard>
      )}

      {tab === "audit" && (
        <GlassCard interactive={false} className="p-6 space-y-2">
          <h2 className="font-display text-xl font-bold mb-3">Read-Only Audit Trail</h2>
          {audit.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-wrap justify-between gap-2 border-b border-[var(--glass-border)] py-2 text-xs font-mono-data"
            >
              <span>
                <strong className="text-[var(--accent-primary)]">{entry.action}</strong> · {entry.target}
              </span>
              <span className="text-[var(--text-secondary)]">
                {entry.actorEmail} · {new Date(entry.createdAt).toLocaleString()}
              </span>
            </div>
          ))}
        </GlassCard>
      )}
    </div>
  );
}
