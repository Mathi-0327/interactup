"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Compass, RotateCcw, Sparkles } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { DebateStanceBoard } from "@/components/ui/DebateStanceBoard";
import { INITIATIVES } from "@/lib/data";

const QUESTIONS = [
  {
    id: "profile",
    prompt: "1. What best describes your current profile?",
    options: ["Undergraduate", "Postgraduate", "Founder", "Working Professional", "Creative / Artist"],
  },
  {
    id: "priority",
    prompt: "2. What is your #1 upskilling priority right now?",
    options: [
      "Impromptu Speaking",
      "Personal Branding / LinkedIn",
      "Mental Wellness",
      "Casework / Analytical",
      "Pitching / Funding",
    ],
  },
  {
    id: "commitment",
    prompt: "3. What weekly commitment fits your schedule?",
    options: ["Highly consistent", "Flexible", "Casual"],
  },
];

const PRIORITY_SLUGS: Record<string, string[]> = {
  "Impromptu Speaking": ["fluency-weekend-sessions", "core-student-community", "theatre-group"],
  "Personal Branding / LinkedIn": ["linkedin-personal-branding", "inspiretalk-leadership", "interactup-professionals"],
  "Mental Wellness": ["connect-circle", "interactup-social", "fluency-weekend-sessions"],
  "Casework / Analytical": ["mind-nutrients", "live-projects", "interactup-professionals"],
  "Pitching / Funding": ["startup-group", "blueprint-syndicate", "interactup-international"],
};

export default function MatchmakerPage() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const selectOption = (qId: string, val: string) => {
    const next = { ...answers, [qId]: val };
    setAnswers(next);
    if (step < QUESTIONS.length - 1) {
      setStep(step + 1);
    } else {
      setStep(QUESTIONS.length);
    }
  };

  const matchedSlugs = PRIORITY_SLUGS[answers.priority] ?? [
    "fluency-weekend-sessions",
    "connect-circle",
    "live-projects",
  ];
  const matchedInitiatives = INITIATIVES.filter((i) => matchedSlugs.includes(i.slug));

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 space-y-8">
      <div className="glass-panel-strong rounded-3xl p-8 sm:p-10 space-y-3">
        <div className="inline-flex items-center gap-2 font-mono-data text-xs text-[var(--accent-primary)]">
          <Compass className="h-4 w-4" /> FIND YOUR PERFECT CIRCLE
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-bold">Circle Matchmaker</h1>
        <p className="text-[var(--text-secondary)]">
          Answer 3 quick questions to get tailored InteractUp circles, fluency cohorts, and active
          showcases suited to your goals.
        </p>
      </div>

      {step < QUESTIONS.length ? (
        <GlassCard strong interactive={false} className="p-8 space-y-6">
          <div className="flex items-center justify-between font-mono-data text-xs text-[var(--text-secondary)]">
            <span>
              STEP {step + 1} OF {QUESTIONS.length}
            </span>
            <div className="flex gap-1.5">
              {QUESTIONS.map((q, idx) => (
                <span
                  key={q.id}
                  className={`h-1.5 w-8 rounded-full ${
                    idx <= step ? "bg-[#D95D39]" : "bg-[var(--glass-border)]"
                  }`}
                />
              ))}
            </div>
          </div>

          <h2 className="font-display text-2xl font-bold">{QUESTIONS[step].prompt}</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {QUESTIONS[step].options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => selectOption(QUESTIONS[step].id, opt)}
                className="text-left rounded-2xl glass-panel p-4 font-medium hover:border-[#D95D39]/50 hover:bg-[var(--accent-primary-soft)] transition"
              >
                {opt}
              </button>
            ))}
          </div>
        </GlassCard>
      ) : (
        <div className="space-y-6">
          <GlassCard strong interactive={false} className="p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono-data text-xs text-[var(--accent-sage)]">
                  <Sparkles className="h-4 w-4" /> PERSONALIZED NEXUS ROUTE READY
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                  Recommended Circles for {answers.profile}
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mt-1">
                  Priority: <strong className="text-[var(--text-primary)]">{answers.priority}</strong> ·
                  Pace: <strong className="text-[var(--text-primary)]">{answers.commitment}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStep(0);
                  setAnswers({});
                }}
                className="glass-pill inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Restart Quiz
              </button>
            </div>
          </GlassCard>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {matchedInitiatives.map((item) => (
              <GlassCard key={item.slug} className="p-6 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="font-mono-data text-[11px] text-[var(--accent-primary)]">{item.category}</div>
                  <h3 className="font-display text-xl font-bold">{item.title}</h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {item.summary}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-[var(--glass-border)]">
                  <Link
                    href={item.ctaHref}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-primary)] hover:underline"
                  >
                    {item.ctaLabel} <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </GlassCard>
            ))}
          </div>

          <GlassCard interactive={false} className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="font-display text-lg font-bold">
                Ready to jump into a live session this week?
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Browse active competitions & Weekend Fluency Arenas or test your voice in Speaker Studio.
              </p>
            </div>
            <div className="flex gap-3">
              <Link href="/events" className="rounded-xl bg-[#D95D39] px-4 py-2.5 text-xs font-semibold text-white">
                Explore Events
              </Link>
              <Link href="/speaker-studio" className="glass-pill rounded-xl px-4 py-2.5 text-xs font-semibold">
                Speaker Studio
              </Link>
            </div>
          </GlassCard>
        </div>
      )}

      <div className="pt-6">
        <DebateStanceBoard />
      </div>
    </div>
  );
}
