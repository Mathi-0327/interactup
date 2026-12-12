"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  Layers,
  Sparkles,
  X,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { INITIATIVES } from "@/lib/data";

const ProgramArtifactScene = dynamic(
  () => import("@/components/three/ProgramArtifactScene").then((m) => m.ProgramArtifactScene),
  { ssr: false }
);

const CATEGORIES = [
  "All Initiatives (13)",
  "Soft Skills & Stage",
  "Hard Skills & Careers",
  "Execution & Startups",
  "Wellness & Global",
] as const;

function ProgramsStageInner() {
  const searchParams = useSearchParams();
  const [selectedCat, setSelectedCat] = useState<string>("All Initiatives (13)");
  const [activeIndex, setActiveIndex] = useState(0);
  const [stageTab, setStageTab] = useState<"overview" | "journey" | "outcomes">("overview");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const filtered = useMemo(
    () =>
      selectedCat === "All Initiatives (13)"
        ? INITIATIVES
        : INITIATIVES.filter((item) => item.category === selectedCat),
    [selectedCat]
  );

  useEffect(() => {
    const slugParam = searchParams.get("select");
    if (slugParam) {
      const idx = INITIATIVES.findIndex((i) => i.slug === slugParam);
      if (idx !== -1) {
        setSelectedCat("All Initiatives (13)");
        setActiveIndex(idx);
      }
    }
  }, [searchParams]);

  const safeIndex = Math.min(activeIndex, Math.max(0, filtered.length - 1));
  const activeItem = filtered[safeIndex] ?? INITIATIVES[0];
  const globalNumber = String(INITIATIVES.findIndex((i) => i.slug === activeItem.slug) + 1).padStart(
    2,
    "0"
  );

  const stepProgram = (dir: -1 | 1) => {
    setActiveIndex((prev) => (prev + dir + filtered.length) % filtered.length);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="glass-panel-strong rounded-3xl p-8 sm:p-10 space-y-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 font-mono-data text-xs text-[var(--accent-primary)]">
              <Sparkles className="h-4 w-4" /> 13 SPECIALIZED INITIATIVES
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight">
              Programs{" "}
              <span className="font-serif-accent italic font-normal text-[var(--accent-primary)]">
                Directory
              </span>
            </h1>
            <p className="text-[var(--text-secondary)] max-w-2xl">
              Explore InteractUp&apos;s specialized communities across public speaking, career
              readiness, startup execution, and global circles.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => stepProgram(-1)}
              aria-label="Previous initiative"
              className="glass-pill h-10 w-10 rounded-full flex items-center justify-center hover:bg-[var(--accent-primary-soft)]"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <span className="font-mono-data text-xs px-2">
              {String(safeIndex + 1).padStart(2, "0")} /{" "}
              {String(filtered.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => stepProgram(1)}
              aria-label="Next initiative"
              className="glass-pill h-10 w-10 rounded-full flex items-center justify-center hover:bg-[var(--accent-primary-soft)]"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCat(cat);
                setActiveIndex(0);
              }}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                selectedCat === cat
                  ? "bg-[#D95D39] text-white shadow-sm"
                  : "glass-pill text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Kinetic Split-Screen Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Rail: Kinetic Numbered Selector (01-13) */}
        <div className="lg:col-span-5 space-y-2">
          {filtered.map((item, idx) => {
            const isSelected = idx === safeIndex;
            const num = String(INITIATIVES.findIndex((i) => i.slug === item.slug) + 1).padStart(
              2,
              "0"
            );
            return (
              <button
                key={item.slug}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`relative w-full text-left rounded-2xl px-4 py-3.5 transition-all flex items-center justify-between gap-3 border ${
                  isSelected
                    ? "glass-panel-strong border-[#D95D39]/45"
                    : "border-transparent hover:bg-[var(--surface-subtle)]"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="program-active-rail"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                    className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-full bg-[#D95D39]"
                  />
                )}
                <div className="flex items-center gap-3.5 pl-1.5">
                  <span
                    className={`font-mono-data text-xs font-bold ${
                      isSelected ? "text-[var(--accent-primary)]" : "text-[var(--text-muted)]"
                    }`}
                  >
                    {num}
                  </span>
                  <div>
                    <div className="font-display font-bold text-sm sm:text-base">{item.title}</div>
                    <div className="text-xs text-[var(--text-secondary)]">{item.tagline}</div>
                  </div>
                </div>
                <ArrowRight
                  className={`h-4 w-4 shrink-0 transition-transform ${
                    isSelected
                      ? "text-[var(--accent-primary)] translate-x-0.5"
                      : "text-[var(--text-muted)] opacity-50"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Right Spotlight Stage: 3D Artifact + Interactive Tabs */}
        <div className="lg:col-span-7 lg:sticky lg:top-24">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeItem.slug}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.24 }}
            >
              <GlassCard strong interactive={false} className="p-7 sm:p-9 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-[var(--accent-primary-soft)] border border-[#D95D39]/25 px-3 py-1 font-mono-data text-[11px] font-semibold text-[var(--accent-primary)]">
                    TRACK {globalNumber} · {activeItem.category.toUpperCase()}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-sage)] hover:underline"
                  >
                    <Layers className="h-3.5 w-3.5" /> Quick Cohort Preview
                  </button>
                </div>

                {/* Live 3D Artifact Canvas */}
                <ProgramArtifactScene category={activeItem.category} />

                <div className="space-y-1.5">
                  <h2 className="font-display text-3xl font-bold">{activeItem.title}</h2>
                  <p className="font-serif-accent italic text-lg text-[var(--accent-gold)]">
                    {activeItem.tagline}
                  </p>
                </div>

                {/* Interactive Stage Tabs */}
                <div className="flex gap-1 rounded-full bg-[var(--surface-subtle)] p-1 border border-[var(--glass-border)] w-fit">
                  {[
                    { id: "overview", label: "Overview" },
                    { id: "journey", label: "3-Step Flow" },
                    { id: "outcomes", label: "Outcomes" },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setStageTab(t.id as typeof stageTab)}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                        stageTab === t.id
                          ? "bg-[#1C1917] text-white"
                          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {stageTab === "overview" && (
                  <div className="space-y-4">
                    <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                      {activeItem.summary}
                    </p>
                    <div className="rounded-2xl bg-[var(--surface-subtle)] border border-[var(--glass-border)] p-4 text-xs">
                      <span className="font-mono-data uppercase tracking-wider text-[var(--text-muted)] block mb-1">
                        Designed For
                      </span>
                      <span className="font-semibold text-[var(--text-primary)]">
                        {activeItem.whoFor}
                      </span>
                    </div>
                  </div>
                )}

                {stageTab === "journey" && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { step: "01", title: "Enter Circle", desc: "Join via open roster or Matchmaker." },
                      { step: "02", title: "Live Practice", desc: "Engage in structured weekly sessions." },
                      { step: "03", title: "Prove Output", desc: "Log streak wins & verified milestones." },
                    ].map((s) => (
                      <div
                        key={s.step}
                        className="rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-subtle)] p-4 space-y-1"
                      >
                        <div className="font-mono-data text-xs text-[var(--accent-primary)] font-bold">
                          STEP {s.step}
                        </div>
                        <div className="font-display font-bold text-sm">{s.title}</div>
                        <div className="text-xs text-[var(--text-secondary)]">{s.desc}</div>
                      </div>
                    ))}
                  </div>
                )}

                {stageTab === "outcomes" && (
                  <div className="space-y-2.5">
                    {activeItem.outcomes.map((o) => (
                      <div
                        key={o}
                        className="flex items-center gap-2.5 rounded-xl border border-[var(--glass-border)] bg-[var(--surface-subtle)] px-4 py-2.5 text-sm"
                      >
                        <CheckCircle2 className="h-4 w-4 text-[var(--accent-sage)] shrink-0" />
                        <span>{o}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-4 border-t border-[var(--glass-border)] flex flex-wrap items-center justify-between gap-3">
                  <Link
                    href={activeItem.ctaHref}
                    className="btn-primary-warm inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
                  >
                    {activeItem.ctaLabel} <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/matchmaker"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
                  >
                    <Compass className="h-3.5 w-3.5" /> Not sure? Take Circle Quiz
                  </Link>
                </div>
              </GlassCard>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Slide-Over Cohort Preview Drawer */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {drawerOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setDrawerOpen(false)}
                className="fixed inset-0 z-[110] bg-black/30 backdrop-blur-sm flex justify-end"
              >
                <motion.div
                  initial={{ x: "100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "100%" }}
                  transition={{ type: "spring", stiffness: 320, damping: 32 }}
                  onClick={(e) => e.stopPropagation()}
                  className="glass-panel-strong !bg-[var(--bg-surface)]/95 w-full max-w-md h-full p-7 sm:p-8 flex flex-col justify-between overflow-y-auto shadow-2xl"
                >
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-data text-xs text-[var(--accent-primary)]">
                        COHORT DOSSIER · {globalNumber}
                      </span>
                      <button
                        type="button"
                        onClick={() => setDrawerOpen(false)}
                        aria-label="Close dossier drawer"
                        className="rounded-full p-1.5 hover:bg-[var(--surface-subtle)]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <h3 className="font-display text-2xl font-bold">{activeItem.title}</h3>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                      {activeItem.summary}
                    </p>
                    <div className="space-y-2">
                      <div className="font-mono-data text-xs uppercase text-[var(--text-muted)]">
                        Core Outcomes
                      </div>
                      {activeItem.outcomes.map((o) => (
                        <div key={o} className="flex items-center gap-2 text-sm">
                          <CheckCircle2 className="h-4 w-4 text-[var(--accent-sage)]" />
                          <span>{o}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="pt-6 border-t border-[var(--glass-border)] flex gap-3">
                    <Link
                      href={activeItem.ctaHref}
                      className="btn-primary-warm flex-1 text-center rounded-full py-3 text-sm font-semibold"
                    >
                      {activeItem.ctaLabel}
                    </Link>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}

export default function ProgramsPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12 text-sm">Loading Programs Stage...</div>}>
      <ProgramsStageInner />
    </Suspense>
  );
}
