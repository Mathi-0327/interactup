"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { CheckCircle2, Compass, Loader2, MapPin, MessageCircle, Sparkles } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { CONTACT_LINKS, IMMERSION_DATA } from "@/lib/data";

const ImmersionDioramaScene = dynamic(
  () => import("@/components/three/ImmersionDioramaScene").then((m) => m.ImmersionDioramaScene),
  { ssr: false }
);

const MIND_GAME_CATS = [
  "All (10)",
  "Strategy & Logic",
  "Technical & Market",
  "Leadership & Ethics",
] as const;

export function ImmersionClient({ ratePerDay }: { ratePerDay: number }) {
  const [gameCat, setGameCat] = useState<string>("All (10)");
  const [showAllLandmarks, setShowAllLandmarks] = useState(false);
  const [activeDay, setActiveDay] = useState(IMMERSION_DATA.scheduleTabs[0].id);

  // Cohort Budget Estimator
  const [students, setStudents] = useState(25);
  const [days, setDays] = useState(3);

  // Proposal form
  const [university, setUniversity] = useState("");
  const [coordinator, setCoordinator] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredMonth, setPreferredMonth] = useState("February 2027");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [refId, setRefId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const perStudentEstimate = days * ratePerDay;
  const totalEstimate = students * perStudentEstimate;

  const formatINR = (val: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val);

  const filteredGames = useMemo(() => {
    if (gameCat === "All (10)") return IMMERSION_DATA.mindGames;
    return IMMERSION_DATA.mindGames.filter((g) => g.category === gameCat);
  }, [gameCat]);

  const visibleLandmarks = showAllLandmarks
    ? IMMERSION_DATA.landmarks
    : IMMERSION_DATA.landmarks.slice(0, 5);

  const activeSchedule =
    IMMERSION_DATA.scheduleTabs.find((s) => s.id === activeDay) ?? IMMERSION_DATA.scheduleTabs[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "university_immersion",
          organization: university,
          contactName: coordinator,
          email,
          phoneOrWhatsapp: phone,
          topic: `New Delhi Immersion (${days} Days · ${students} Students · ${preferredMonth})`,
          budgetOrCohort: `${students} students × ${days} days`,
          estimatedTotal: `${formatINR(totalEstimate)} (Indicative)`,
          message:
            notes || `Requesting tailored New Delhi immersion proposal for ${preferredMonth}.`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit proposal request.");
      } else {
        setRefId(data.enquiry.referenceId);
      }
    } catch {
      setError("Network error. Please retry.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-16">
      {/* HERO */}
      <section className="glass-panel-strong rounded-3xl p-8 sm:p-12 space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-primary-soft)] border border-[#D95D39]/25 px-3.5 py-1.5 font-mono-data text-xs font-semibold text-[var(--accent-primary)]">
          <MapPin className="h-3.5 w-3.5" /> NEW DELHI FLAGSHIP EDITION · 20+ STUDENTS · 2–7 DAYS
        </div>
        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight">
          University Immersion Program —{" "}
          <span className="font-serif-accent italic font-normal text-[var(--accent-primary)]">
            Where academic theory meets real-world execution.
          </span>
        </h1>
        <p className="text-[var(--text-secondary)] max-w-3xl text-base sm:text-lg leading-relaxed">
          Customizable 2 to 7-day experiential leadership cohorts in New Delhi built with Deans and
          Placement Cells—combining live market simulations, InteractUp Credits observation,
          strategic mind games, and cultural immersion starting at{" "}
          <span className="font-mono-data text-[var(--text-primary)] font-semibold">
            {formatINR(ratePerDay)} / student / day
          </span>
          .
        </p>
        <div className="flex flex-wrap gap-3">
          <a href="#estimator" className="btn-primary-warm rounded-full px-6 py-3 text-sm font-semibold">
            Estimate Cohort Investment
          </a>
          <a href="#proposal" className="glass-pill rounded-full px-6 py-3 text-sm font-semibold">
            Request Tailored Proposal
          </a>
        </div>
      </section>

      {/* 01 PEDAGOGY */}
      <section className="space-y-6">
        <div>
          <div className="font-mono-data text-xs text-[var(--accent-primary)] font-semibold">
            01 · PEDAGOGICAL ARCHITECTURE
          </div>
          <h2 className="font-display text-3xl font-bold mt-1">Four-Stage Experiential Cycle</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {IMMERSION_DATA.pedagogy.map((p) => (
            <GlassCard key={p.step} className="p-6 space-y-2">
              <div className="font-mono-data text-xs text-[var(--accent-gold)] font-semibold">
                STAGE {p.step}
              </div>
              <h3 className="font-display text-xl font-bold">{p.title}</h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{p.desc}</p>
            </GlassCard>
          ))}
        </div>

        <GlassCard interactive={false} className="p-6">
          <div className="font-mono-data text-xs text-[var(--accent-sage)] font-semibold mb-3">
            12 CORE COMPETENCIES OBSERVED
          </div>
          <div className="flex flex-wrap gap-2">
            {IMMERSION_DATA.competencies.map((comp) => (
              <span
                key={comp}
                className="rounded-full border border-[var(--glass-border)] bg-[var(--surface-subtle)] px-3 py-1 text-xs font-medium"
              >
                {comp}
              </span>
            ))}
          </div>
        </GlassCard>
      </section>

      {/* 02 WORKSHOPS & INTERACTUP CREDITS */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <GlassCard interactive={false} className="lg:col-span-6 p-7 space-y-4">
          <div className="font-mono-data text-xs text-[var(--accent-primary)] font-semibold">
            02 · WORKSHOPS &amp; PERFORMANCE ARENAS
          </div>
          <h2 className="font-display text-2xl font-bold">High-Energy Execution Arenas</h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Students step outside passive lectures into AdMack creative sprints, Zero-Slide
            Business Pitches, Spotlight Stage Arenas, and rapid consensus roundtables.
          </p>
        </GlassCard>
        <GlassCard interactive={false} className="lg:col-span-6 p-7 space-y-4">
          <div className="font-mono-data text-xs text-[var(--accent-gold)] font-semibold">
            BEHAVIOURAL RUBRIC · INTERACTUP CREDITS
          </div>
          <h2 className="font-display text-2xl font-bold">8-Dimension Assessment Currency</h2>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {IMMERSION_DATA.creditDimensions.map((dim) => (
              <div
                key={dim}
                className="rounded-xl border border-[var(--glass-border)] bg-[var(--surface-subtle)] px-3 py-2 font-medium"
              >
                {dim}
              </div>
            ))}
          </div>
        </GlassCard>
      </section>

      {/* 03 MIND GAMES */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="font-mono-data text-xs text-[var(--accent-primary)] font-semibold">
              03 · THE REAL DELHI MARKET CHALLENGE &amp; MIND GAMES
            </div>
            <h2 className="font-display text-3xl font-bold mt-1">10 Curated Competitive Arenas</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {MIND_GAME_CATS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setGameCat(c)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  gameCat === c
                    ? "bg-[#D95D39] text-white"
                    : "glass-pill text-[var(--text-secondary)]"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {filteredGames.map((game) => (
            <GlassCard key={game.num} className="p-5 space-y-2">
              <div className="font-mono-data text-xs text-[var(--accent-primary)] font-semibold">
                {game.num}
              </div>
              <h3 className="font-display text-base font-bold">{game.title}</h3>
              <div className="text-[11px] text-[var(--accent-gold)] font-mono-data font-medium">
                {game.category}
              </div>
              <p className="text-xs text-[var(--text-secondary)]">{game.focus}</p>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* 04 CULTURAL EXPOSURE & 05 MODULAR SCHEDULE */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <GlassCard interactive={false} className="lg:col-span-5 p-7 space-y-4">
          <div className="font-mono-data text-xs text-[var(--accent-sage)] font-semibold">
            04 · CITY &amp; CULTURAL EXPOSURE
          </div>
          <h2 className="font-display text-2xl font-bold">New Delhi Landmarks &amp; Evenings</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { img: "/media/delhi-india-gate.jpg", label: "India Gate" },
              { img: "/media/delhi-humayun.jpg", label: "Humayun Complex" },
              { img: "/media/delhi-qutub.jpg", label: "Qutub Minar" },
              { img: "/media/delhi-lotus.jpg", label: "Lotus Temple" },
            ].map((photo) => (
              <div
                key={photo.label}
                className="relative h-24 rounded-xl overflow-hidden border border-[var(--glass-border)] group"
              >
                <img
                  src={photo.img}
                  alt={photo.label}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
                <span className="absolute bottom-1.5 left-2 font-mono-data text-[10px] font-semibold text-white">
                  {photo.label}
                </span>
              </div>
            ))}
          </div>
          <div className="space-y-2.5">
            {visibleLandmarks.map((l) => (
              <div
                key={l.name}
                className="rounded-xl border border-[var(--glass-border)] bg-[var(--surface-subtle)] px-3.5 py-2.5"
              >
                <div className="text-sm font-semibold flex items-center gap-2">
                  <Compass className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  {l.name}
                </div>
                <div className="text-xs text-[var(--text-secondary)] mt-0.5">{l.note}</div>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowAllLandmarks((s) => !s)}
            className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
          >
            {showAllLandmarks ? "Show Fewer Destinations" : "See More Destinations (+7)"}
          </button>
        </GlassCard>

        <GlassCard interactive={false} className="lg:col-span-7 p-7 space-y-5">
          <div className="font-mono-data text-xs text-[var(--accent-gold)] font-semibold">
            MODULAR SCHEDULE
          </div>
          <h2 className="font-display text-2xl font-bold">Day-by-Day Cohort Flow</h2>
          <ImmersionDioramaScene activeDay={activeDay} />
          <div className="flex flex-wrap gap-2">
            {IMMERSION_DATA.scheduleTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveDay(tab.id)}
                className={`rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                  activeDay === tab.id
                    ? "bg-[#D95D39] text-white"
                    : "glass-pill text-[var(--text-secondary)]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <ul className="space-y-3 pt-2 border-l-2 border-[#D95D39]/30 pl-4 ml-1">
            {activeSchedule.items.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm">
                <CheckCircle2 className="h-4 w-4 text-[var(--accent-sage)] mt-0.5 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </GlassCard>
      </section>

      {/* 06 COHORT BUDGET ESTIMATOR + PROPOSAL FORM */}
      <section id="estimator" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <GlassCard strong interactive={false} className="lg:col-span-6 p-8 space-y-6">
          <div className="space-y-1">
            <div className="font-mono-data text-xs text-[var(--accent-primary)] font-semibold">
              06 · COHORT BUDGET ESTIMATOR
            </div>
            <h2 className="font-display text-3xl font-bold">Estimate Cohort Investment</h2>
          </div>

          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Cohort Size</span>
                <span className="font-mono-data font-bold text-[var(--accent-primary)]">
                  {students} Students
                </span>
              </div>
              <input
                type="range"
                min={20}
                max={300}
                step={5}
                value={students}
                onChange={(e) => setStudents(Number(e.target.value))}
                aria-label="Cohort size in students"
                className="w-full accent-[#D95D39]"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Immersion Duration</span>
                <span className="font-mono-data font-bold text-[var(--accent-primary)]">
                  {days} Days
                </span>
              </div>
              <div className="flex gap-2">
                {[2, 3, 4, 5, 6, 7].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDays(d)}
                    className={`flex-1 rounded-xl py-2 font-mono-data text-xs font-semibold ${
                      days === d ? "bg-[#D95D39] text-white" : "glass-pill"
                    }`}
                  >
                    {d}D
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--accent-primary-soft)] border border-[#D95D39]/25 p-5 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-[var(--text-secondary)]">Per Student ({days} days)</span>
              <span className="font-mono-data font-bold">{formatINR(perStudentEstimate)}</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-sm font-medium">Total Cohort Estimate</span>
              <span className="font-display text-3xl font-bold text-gradient-aurora">
                {formatINR(totalEstimate)}
              </span>
            </div>
            <div className="text-[11px] font-mono-data text-[var(--text-muted)] pt-1">
              Indicative estimate, not a final quote · Base rate {formatINR(ratePerDay)}/student/day.
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <div className="font-mono-data text-[11px] text-[var(--accent-sage)] font-semibold mb-2">
                ALL-INCLUSIVE
              </div>
              <ul className="space-y-1 text-xs text-[var(--text-secondary)]">
                {IMMERSION_DATA.inclusions.slice(0, 4).map((i) => (
                  <li key={i}>• {i}</li>
                ))}
              </ul>
            </div>
            <div>
              <div className="font-mono-data text-[11px] text-[var(--accent-gold)] font-semibold mb-2">
                KEY OUTCOMES
              </div>
              <ul className="space-y-1 text-xs text-[var(--text-secondary)]">
                {IMMERSION_DATA.outcomes.slice(0, 4).map((o) => (
                  <li key={o}>• {o}</li>
                ))}
              </ul>
            </div>
          </div>
        </GlassCard>

        <GlassCard id="proposal" strong interactive={false} className="lg:col-span-6 p-8 space-y-5">
          <div className="flex items-center gap-2 font-mono-data text-xs text-[var(--accent-primary)] font-semibold">
            <Sparkles className="h-4 w-4" /> REQUEST TAILORED UNIVERSITY PROPOSAL
          </div>
          <h2 className="font-display text-2xl font-bold">Lock Your Cohort Dates</h2>

          {refId ? (
            <div className="rounded-2xl border border-[#2F7D63]/35 bg-[var(--accent-sage-soft)] p-6 space-y-3">
              <div className="flex items-center gap-2 text-[var(--accent-sage)] font-semibold">
                <CheckCircle2 className="h-5 w-5" /> Proposal Request Saved
              </div>
              <p className="text-sm text-[var(--text-secondary)]">
                Reference ID:{" "}
                <span className="font-mono-data text-[var(--text-primary)] font-bold">{refId}</span>
                . Our Institutional Immersion Desk will reach out with a tailored itinerary for{" "}
                {students} students ({days} days).
              </p>
              <a
                href={`${CONTACT_LINKS.whatsappDirect}?text=${encodeURIComponent(
                  `Hi InteractUp Team, we submitted University Immersion Proposal ${refId} for ${university} (${students} students, ${days} days, est ${formatINR(totalEstimate)}).`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#2F7D63] px-4 py-2 text-xs font-semibold text-white"
              >
                <MessageCircle className="h-4 w-4" /> Optional: Fast-Track on WhatsApp
              </a>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">University / College Name *</label>
                  <input
                    required
                    value={university}
                    onChange={(e) => setUniversity(e.target.value)}
                    placeholder="e.g. Christ University"
                    className="input-glass w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Faculty / Coordinator *</label>
                  <input
                    required
                    value={coordinator}
                    onChange={(e) => setCoordinator(e.target.value)}
                    placeholder="Dr. / Prof. Name"
                    className="input-glass w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Official Email *</label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="coordinator@university.edu.in"
                    className="input-glass w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Phone / WhatsApp</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98..."
                    className="input-glass w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Preferred Month</label>
                <input
                  value={preferredMonth}
                  onChange={(e) => setPreferredMonth(e.target.value)}
                  className="input-glass w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Goals or Custom Tracks</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share focus areas (e.g. MBA market challenge, tech hackathon, faculty debrief)..."
                  className="input-glass w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              {error && <p className="text-xs text-rose-600">{error}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary-warm w-full inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit Proposal Request ({formatINR(totalEstimate)})
              </button>
            </form>
          )}
        </GlassCard>
      </section>
    </div>
  );
}
