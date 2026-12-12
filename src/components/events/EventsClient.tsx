"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Calendar, Filter, Play, Ticket, Users, X } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { DebateStanceBoard } from "@/components/ui/DebateStanceBoard";
import { GALLERY_REELS } from "@/lib/data";
import type { NexusEvent } from "@/lib/types";

const StreakMedallionScene = dynamic(
  () => import("@/components/three/StreakMedallionScene").then((m) => m.StreakMedallionScene),
  { ssr: false }
);

const CATEGORIES = [
  "All",
  "Hackathon",
  "Debate & Speaking",
  "Case & Finance",
  "Wellness & Circle",
  "Workshop",
  "Showcase",
];

const MODES = ["All", "Online", "Hybrid", "In-Person"];
const REEL_CATS = [
  "All Archive",
  "Leader Talks",
  "Debates & Battles",
  "Reels & Clips",
  "Workshops & Meetups",
];

export function EventsClient({ events }: { events: NexusEvent[] }) {
  const [cat, setCat] = useState("All");
  const [mode, setMode] = useState("All");
  const [reelCat, setReelCat] = useState("All Archive");
  const [activeReelId, setActiveReelId] = useState<string | null>(null);
  const [focusedEventId, setFocusedEventId] = useState(events[0]?.id ?? "");

  const filteredEvents = useMemo(() => {
    return events.filter((e) => {
      const matchCat = cat === "All" || e.category === cat;
      const matchMode = mode === "All" || e.mode === mode;
      return matchCat && matchMode;
    });
  }, [events, cat, mode]);

  const filteredReels = useMemo(() => {
    if (reelCat === "All Archive") return GALLERY_REELS;
    return GALLERY_REELS.filter((r) => r.category === reelCat);
  }, [reelCat]);

  const spotlight =
    filteredEvents.find((e) => e.id === focusedEventId) ?? filteredEvents[0] ?? null;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-16">
      {/* Header & Filters */}
      <div className="glass-panel-strong rounded-3xl p-8 sm:p-10 space-y-6">
        <div className="space-y-2">
          <div className="font-mono-data text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
            ACTIVE COMPETITIONS &amp; SHOWCASES
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold">
            Events, Hackathons &amp;{" "}
            <span className="font-serif-accent italic font-normal text-[var(--accent-primary)]">
              Speaking Arenas
            </span>
          </h1>
          <p className="text-[var(--text-secondary)] max-w-2xl">
            National hackathons, parliamentary debates, case leagues, and community circles.
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-mono-data text-[var(--text-muted)] mr-1">
              <Filter className="h-3.5 w-3.5" /> Track:
            </span>
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  cat === c
                    ? "bg-[#D95D39] text-white"
                    : "glass-pill text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono-data text-[var(--text-muted)] mr-1">Mode:</span>
            {MODES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  mode === m
                    ? "bg-[#1C1917] text-white"
                    : "border border-[var(--glass-border)] text-[var(--text-secondary)]"
                }`}
              >
                {m}
              </button>
            ))}
            <span className="ml-auto font-mono-data text-xs text-[var(--text-muted)]">
              Showing {filteredEvents.length} of {events.length}
            </span>
          </div>
        </div>
      </div>

      {/* Editorial Runway + Live Holographic Pass */}
      {filteredEvents.length === 0 ? (
        <GlassCard className="p-10 text-center space-y-3">
          <p className="text-lg font-display font-semibold">No events match your current filters.</p>
          <button
            type="button"
            onClick={() => {
              setCat("All");
              setMode("All");
            }}
            className="btn-primary-warm rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            Clear Filters
          </button>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-3.5">
            {filteredEvents.map((evt) => {
              const active = spotlight?.id === evt.id;
              return (
                <div
                  key={evt.id}
                  onMouseEnter={() => setFocusedEventId(evt.id)}
                  onClick={() => setFocusedEventId(evt.id)}
                  className="cursor-pointer"
                >
                  <GlassCard
                    strong={active}
                    className={`p-6 transition ${active ? "border-[#D95D39]/50" : ""}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-data mb-2">
                      <span className="rounded-full bg-[var(--accent-primary-soft)] border border-[#D95D39]/25 px-2.5 py-0.5 text-[var(--accent-primary)] font-semibold">
                        {evt.category}
                      </span>
                      <span className="text-[var(--text-muted)]">{evt.mode} · {evt.dateLabel}</span>
                    </div>
                    <h2 className="font-display text-xl font-bold">{evt.title}</h2>
                    <p className="text-sm text-[var(--text-secondary)] mt-1.5 line-clamp-2">
                      {evt.summary}
                    </p>
                    <div className="mt-4 flex items-center justify-between text-xs">
                      <span className="font-mono-data text-[var(--text-muted)] inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-[var(--accent-sage)]" />
                        {evt.registeredCount}
                        {evt.capacity ? `/${evt.capacity}` : ""} registered
                      </span>
                      <Link
                        href={`/events/${evt.slug}`}
                        className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline"
                      >
                        Register <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </GlassCard>
                </div>
              );
            })}
          </div>

          {spotlight && (
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <GlassCard strong className="p-7 space-y-5 border-[#B7791F]/35">
                <div className="flex items-center justify-between font-mono-data text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[var(--accent-gold)] font-semibold">
                    <Ticket className="h-4 w-4" /> LIVE NEXUS PASS
                  </span>
                  <span className="text-[var(--text-muted)]">2026–2027</span>
                </div>

                <StreakMedallionScene tierIndex={4} compact />

                <div className="rounded-2xl bg-[var(--surface-subtle)] border border-[var(--glass-border)] p-5 space-y-3">
                  <div className="font-mono-data text-[11px] text-[var(--accent-primary)]">
                    {spotlight.category.toUpperCase()} · {spotlight.mode.toUpperCase()}
                  </div>
                  <h3 className="font-display text-2xl font-bold leading-snug">
                    {spotlight.title}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {spotlight.summary}
                  </p>
                  {spotlight.prizeOrReward && (
                    <div className="rounded-xl bg-[var(--accent-gold-soft)] border border-[#B7791F]/25 px-3 py-2 text-xs font-semibold text-[var(--accent-gold)]">
                      {spotlight.prizeOrReward}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs font-mono-data text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                    {spotlight.dateLabel}
                  </span>
                  <span>{spotlight.venue}</span>
                </div>

                <Link
                  href={`/events/${spotlight.slug}`}
                  className="btn-primary-warm w-full inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold"
                >
                  Open Event &amp; Reserve Spot <ArrowRight className="h-4 w-4" />
                </Link>
              </GlassCard>
            </div>
          )}
        </div>
      )}

      {/* Live Experience Gallery */}
      <section id="gallery" className="space-y-6 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="font-mono-data text-xs uppercase tracking-widest text-[var(--accent-gold)] font-semibold">
              THE LIVE EXPERIENCE GALLERY
            </div>
            <h2 className="font-display text-3xl font-bold mt-1">
              Simulations, Mock Press &amp; JAM 2.0 Highlights
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {REEL_CATS.map((rc) => (
              <button
                key={rc}
                type="button"
                onClick={() => setReelCat(rc)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  reelCat === rc
                    ? "bg-[#D95D39] text-white"
                    : "glass-pill text-[var(--text-secondary)]"
                }`}
              >
                {rc}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredReels.map((reel, idx) => {
            const playing = activeReelId === reel.id;
            const thumb =
              idx === 0
                ? "/media/stage-speaking.jpg"
                : idx === 1
                ? "/media/campus-auditorium.jpg"
                : idx === 2
                ? "/media/students-collab.jpg"
                : "/media/delhi-india-gate.jpg";
            return (
              <GlassCard key={reel.id} className="overflow-hidden flex flex-col justify-between">
                <div className="relative h-48 w-full overflow-hidden">
                  {playing ? (
                    <video
                      src="/media/collab-clip.webm"
                      poster={thumb}
                      controls
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="h-full w-full object-cover bg-black"
                    />
                  ) : (
                    <>
                      <img
                        src={thumb}
                        alt={reel.title}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                      <span className="absolute bottom-3 left-4 rounded-full bg-white/90 px-3 py-0.5 font-mono-data text-[10px] font-bold text-[#1C1917]">
                        {reel.format} · {reel.duration}
                      </span>
                    </>
                  )}
                </div>
                <div className="p-6 space-y-3">
                  <h3 className="font-display text-xl font-bold">{reel.title}</h3>
                  <p className="text-sm text-[var(--text-secondary)]">{reel.summary}</p>
                  {playing ? (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-2xl border border-[#D95D39]/35 bg-[var(--accent-primary-soft)] p-4 text-xs space-y-2"
                    >
                      <div className="flex items-center justify-between font-mono-data text-[var(--accent-primary)] font-semibold">
                        <span>SIMULATION FORMAT BREAKDOWN</span>
                        <button
                          type="button"
                          onClick={() => setActiveReelId(null)}
                          aria-label="Close video player"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="text-[var(--text-secondary)]">
                        Structure: 60s opening framing → 90s rapid cross-examination → peer rubric
                        feedback on vocal steadiness &amp; filler control.
                      </p>
                      <Link
                        href="/speaker-studio"
                        className="inline-block text-[var(--accent-primary)] font-semibold hover:underline"
                      >
                        Practice this drill in Speaker Studio →
                      </Link>
                    </motion.div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveReelId(reel.id)}
                      className="inline-flex items-center gap-2 rounded-full glass-pill px-4 py-2 text-xs font-semibold hover:bg-[var(--accent-primary-soft)]"
                    >
                      <Play className="h-3.5 w-3.5 text-[var(--accent-primary)]" /> Watch Sample
                      Session Video
                    </button>
                  )}
                </div>
              </GlassCard>
            );
          })}
        </div>
      </section>

      {/* Take a Stand Debate Stance Board */}
      <DebateStanceBoard />
    </div>
  );
}
