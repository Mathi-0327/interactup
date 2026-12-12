"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Award, Check, Copy, Flame, RotateCcw, Share2, Trophy } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { NexusPassGenerator } from "@/components/ui/NexusPassGenerator";
import { STREAK_TIERS } from "@/lib/data";
import { playRankCelebration } from "@/lib/sound";

const StreakMedallionScene = dynamic(
  () => import("@/components/three/StreakMedallionScene").then((m) => m.StreakMedallionScene),
  { ssr: false }
);

const MILESTONES = [
  "Fluency Debate Session",
  "Streak Rewards Certificate",
  "Corporate Case Study",
  "Connect Circle Wellness Milestone",
  "Startup Hub Pitch",
];

export default function StreakArenaPage() {
  const [wins, setWins] = useState(3);
  const [streak, setStreak] = useState(3);
  const [feed, setFeed] = useState<string[]>([
    "Started in Bronze II — ready to build your consistency streak.",
  ]);

  // LinkedIn Builder
  const [milestone, setMilestone] = useState(MILESTONES[0]);
  const [winLine, setWinLine] = useState(
    "Delivered a 60-second zero-hesitation rebuttal during Saturday's Turncoat Debate."
  );
  const [copied, setCopied] = useState(false);

  const currentTierIdx = useMemo(() => {
    let idx = 0;
    STREAK_TIERS.forEach((t, i) => {
      if (wins >= t.winsRequired) idx = i;
    });
    return idx;
  }, [wins]);

  const currentTier = STREAK_TIERS[currentTierIdx];

  const handleWin = () => {
    const nextWins = wins + 1;
    const nextStreak = streak + 1;
    setWins(nextWins);
    setStreak(nextStreak);
    playRankCelebration();
    setFeed((f) => [
      `Win logged! Total wins: ${nextWins} · Active streak: ${nextStreak}`,
      ...f.slice(0, 4),
    ]);
  };

  const handleLoss = () => {
    setStreak(0);
    setFeed((f) => [
      `Session paused cleanly — streak reset to 0, rank (${currentTier.tier}) preserved without demotion.`,
      ...f.slice(0, 4),
    ]);
  };

  const handleReset = () => {
    setWins(0);
    setStreak(0);
    setFeed(["Simulator reset to Bronze II."]);
  };

  const generatedPost = `Milestone unlocked: ${milestone} with @InteractUp!\n\n${winLine}\n\nWhat helped most wasn't waiting until I felt "ready"—it was stepping into live peer rounds, practicing consistently, and measuring real progress (${currentTier.tier} · ${wins} wins).\n\nIf you're a student or young professional looking to beat stage fear or execute real-world projects, jump into a circle on InteractUp Nexus.\n\n#InteractUp #PublicSpeaking #StudentLeadership #GrowthMindset`;

  const copyPost = async () => {
    try {
      await navigator.clipboard.writeText(generatedPost);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-12">
      <div className="glass-panel-strong rounded-3xl p-8 sm:p-10 space-y-3">
        <div className="inline-flex items-center gap-2 font-mono-data text-xs text-[var(--accent-gold)]">
          <Trophy className="h-4 w-4" /> CERTIFICATE STREAK SYSTEM · CONSISTENCY OVER EGO
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold">
          Streak Arena & LinkedIn Portfolio Builder
        </h1>
        <p className="text-[var(--text-secondary)] max-w-2xl">
          Earn progress from Bronze II to Gold I without rank punishment on missed rounds, and turn
          real speaking or case wins into crisp LinkedIn storytelling.
        </p>
      </div>

      {/* Rank Ladder */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {STREAK_TIERS.map((t) => {
          const active = t.tier === currentTier.tier;
          return (
            <GlassCard
              key={t.tier}
              strong={active}
              className={`p-5 space-y-2 ${active ? "border-[#B7791F]/55" : "opacity-80"}`}
            >
              <div className="flex items-center justify-between">
                <Award className="h-5 w-5" style={{ color: t.color }} />
                <span className="font-mono-data text-[11px] text-[var(--text-secondary)]">
                  {t.winsRequired}+ wins
                </span>
              </div>
              <div className="font-display text-lg font-bold">{t.tier}</div>
              <div className="text-xs font-semibold text-[var(--accent-primary)]">{t.badge}</div>
              <p className="text-[11px] text-[var(--text-secondary)]">{t.perk}</p>
            </GlassCard>
          );
        })}
      </div>

      {/* Simulator + LinkedIn Builder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <GlassCard strong interactive={false} className="lg:col-span-5 p-7 space-y-5">
          <div className="font-mono-data text-xs text-[var(--accent-primary)]">STREAK SIMULATOR</div>
          <StreakMedallionScene tierIndex={currentTierIdx} />
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[var(--glass-border)] p-4">
              <div className="font-mono-data text-[11px] text-[var(--text-secondary)]">CURRENT RANK</div>
              <div className="font-display text-2xl font-bold text-[var(--accent-gold)] mt-1">
                {currentTier.tier}
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--glass-border)] p-4">
              <div className="font-mono-data text-[11px] text-[var(--text-secondary)]">WIN STREAK</div>
              <div className="font-display text-2xl font-bold flex items-center gap-1.5 mt-1">
                <Flame className="h-5 w-5 text-[var(--accent-primary)]" />
                {streak}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleWin}
              className="rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
            >
              Win Match (+1)
            </button>
            <button
              type="button"
              onClick={handleLoss}
              className="rounded-xl bg-[var(--accent-gold-soft)] border border-[#B7791F]/30 px-4 py-2.5 text-xs font-semibold text-[var(--accent-gold)]"
            >
              Pause / Loss (Keep Rank)
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="glass-pill inline-flex items-center gap-1 rounded-xl px-3.5 py-2.5 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>

          <div className="space-y-2 pt-2 border-t border-[var(--glass-border)]">
            <div className="font-mono-data text-[11px] text-[var(--text-secondary)]">
              SIMULATION FEED
            </div>
            {feed.map((f, i) => (
              <div key={i} className="text-xs text-[var(--text-secondary)]">
                • {f}
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard strong interactive={false} className="lg:col-span-7 p-7 space-y-5">
          <div className="flex items-center justify-between">
            <div className="font-mono-data text-xs text-[var(--accent-primary)] flex items-center gap-1.5">
              <Share2 className="h-3.5 w-3.5" /> VIRAL LINKEDIN PORTFOLIO BUILDER
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1.5">Accomplishment Track</label>
              <select
                value={milestone}
                onChange={(e) => setMilestone(e.target.value)}
                className="input-glass w-full rounded-xl px-3.5 py-2.5 text-sm"
              >
                {MILESTONES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5">Your 1-Sentence Win</label>
              <input
                value={winLine}
                onChange={(e) => setWinLine(e.target.value)}
                className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-input)] p-5 whitespace-pre-wrap text-sm text-[var(--text-secondary)] leading-relaxed">
            {generatedPost}
          </div>

          <button
            type="button"
            onClick={() => void copyPost()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#D95D39] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#C24B28]"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied to Clipboard" : "Copy Post Content"}
          </button>
        </GlassCard>
      </div>

      {/* Downloadable 3D Holographic Nexus Pass Generator */}
      <NexusPassGenerator rankLabel={`${currentTier.tier} · ${currentTier.badge}`} />
    </div>
  );
}
