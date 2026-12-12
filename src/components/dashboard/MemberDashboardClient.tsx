"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Award, Check, Flame, Globe2, Lock, Mic, Ticket } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { NexusPassGenerator } from "@/components/ui/NexusPassGenerator";
import type { EventRegistration, PracticeSession, SafeUser } from "@/lib/types";

export function MemberDashboardClient({
  initialUser,
  registrations,
  sessions,
}: {
  initialUser: SafeUser;
  registrations: EventRegistration[];
  sessions: PracticeSession[];
}) {
  const [user, setUser] = useState(initialUser);
  const [name, setName] = useState(initialUser.name);
  const [org, setOrg] = useState(initialUser.organization);
  const [bio, setBio] = useState(initialUser.bio || "");
  const [portfolioPublic, setPortfolioPublic] = useState(initialUser.portfolioPublic);
  const [saved, setSaved] = useState(false);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, organization: org, bio, portfolioPublic }),
    });
    if (res.ok) {
      const data = await res.json();
      setUser(data.user);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-10">
      <div className="glass-panel-strong rounded-3xl p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="font-mono-data text-xs text-[var(--accent-primary)]">MEMBER NEXUS · {user.role.toUpperCase()}</div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1">
            Welcome back, {user.name}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {user.organization} · {user.email}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/speaker-studio" className="rounded-xl bg-[#D95D39] px-4 py-2.5 text-sm font-semibold text-white">
            Practice 30s Drill
          </Link>
          <Link href="/events" className="glass-pill rounded-xl px-4 py-2.5 text-sm font-semibold">
            Browse Events
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-5">
          <div className="font-mono-data text-xs text-[var(--text-secondary)]">ACTIVE STREAK</div>
          <div className="font-display text-3xl font-bold flex items-center gap-2 mt-1 text-[var(--accent-primary)]">
            <Flame className="h-6 w-6" /> {user.streakDays} days
          </div>
        </GlassCard>
        <GlassCard className="p-5">
          <div className="font-mono-data text-xs text-[var(--text-secondary)]">EVENT PASSES</div>
          <div className="font-display text-3xl font-bold flex items-center gap-2 mt-1 text-[var(--accent-primary)]">
            <Ticket className="h-6 w-6" /> {registrations.length}
          </div>
        </GlassCard>
        <GlassCard className="p-5">
          <div className="font-mono-data text-xs text-[var(--text-secondary)]">STUDIO SESSIONS</div>
          <div className="font-display text-3xl font-bold flex items-center gap-2 mt-1 text-[var(--accent-primary)]">
            <Mic className="h-6 w-6" /> {sessions.length}
          </div>
        </GlassCard>
        <GlassCard className="p-5">
          <div className="font-mono-data text-xs text-[var(--text-secondary)]">PORTFOLIO</div>
          <div className="font-display text-xl font-bold flex items-center gap-2 mt-2 text-[var(--accent-sage)]">
            {portfolioPublic ? <Globe2 className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
            {portfolioPublic ? "Public" : "Private"}
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Registrations + Speaker Studio History */}
        <div className="lg:col-span-7 space-y-6">
          <GlassCard interactive={false} className="p-6 space-y-4">
            <h2 className="font-display text-xl font-bold flex items-center gap-2">
              <Ticket className="h-5 w-5 text-[var(--accent-primary)]" /> My Event Registrations
            </h2>
            {registrations.length === 0 ? (
              <div className="text-sm text-[var(--text-secondary)] space-y-2">
                <p>No registrations yet.</p>
                <Link href="/events" className="text-[var(--accent-primary)] hover:underline font-semibold">
                  Explore active competitions →
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {registrations.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-xl border border-[var(--glass-border)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-semibold text-sm">{r.eventTitle}</div>
                      <div className="text-xs text-[var(--text-secondary)]">
                        Registered {new Date(r.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <span className="font-mono-data text-xs rounded-full bg-[var(--accent-sage-soft)] border border-[#2F7D63]/30 px-3 py-1 text-[var(--accent-sage)]">
                      PASS {r.passCode}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>

          <GlassCard interactive={false} className="p-6 space-y-4">
            <h2 className="font-display text-xl font-bold flex items-center gap-2">
              <Award className="h-5 w-5 text-[var(--accent-gold)]" /> Speaker Studio History
            </h2>
            {sessions.length === 0 ? (
              <div className="text-sm text-[var(--text-secondary)]">
                Complete a 30-second drill in{" "}
                <Link href="/speaker-studio" className="text-[var(--accent-primary)] hover:underline">
                  Speaker Studio
                </Link>{" "}
                to track your WPM and filler reduction.
              </div>
            ) : (
              <div className="space-y-3">
                {sessions.map((s) => (
                  <div key={s.id} className="rounded-xl border border-[var(--glass-border)] p-4 space-y-1.5">
                    <div className="flex flex-wrap justify-between gap-2 text-xs font-mono-data">
                      <span className="text-[var(--accent-primary)]">{s.wpm} WPM · {s.fillerCount} fillers</span>
                      <span className="text-[var(--text-secondary)]">
                        {new Date(s.createdAt).toLocaleDateString()} · {s.mode}
                      </span>
                    </div>
                    <div className="text-sm font-semibold">{s.topic}</div>
                    <div className="text-xs text-[var(--text-secondary)] line-clamp-2">
                      {s.transcriptPreview}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>

        {/* Profile & Portfolio Settings */}
        <GlassCard strong interactive={false} className="lg:col-span-5 p-6 space-y-4 h-fit">
          <h2 className="font-display text-xl font-bold">Profile & Portfolio Settings</h2>
          <form onSubmit={saveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-1">Full Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">College / Organization</label>
              <input
                value={org}
                onChange={(e) => setOrg(e.target.value)}
                className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Achievement Bio</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={portfolioPublic}
                onChange={(e) => setPortfolioPublic(e.target.checked)}
                className="accent-[#D95D39]"
              />
              Make Achievement Portfolio discoverable
            </label>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#D95D39] px-4 py-2.5 text-sm font-semibold text-white"
            >
              {saved && <Check className="h-4 w-4" />}
              {saved ? "Saved" : "Save Settings"}
            </button>
          </form>
        </GlassCard>
      </div>

      <NexusPassGenerator
        defaultName={user.name}
        defaultOrg={user.organization}
        rankLabel={`${user.streakDays}-Day Active Streak`}
      />
    </div>
  );
}
