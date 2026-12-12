"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, MessageSquare, ThumbsDown, ThumbsUp } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import type { DebateMotion } from "@/lib/types";
import { playChimeSuccess } from "@/lib/sound";

export function DebateStanceBoard() {
  const [stances, setStances] = useState<DebateMotion[]>([]);
  const [voted, setVoted] = useState<Record<string, "for" | "against">>({});

  useEffect(() => {
    void fetch("/api/stances", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.stances) setStances(d.stances);
      })
      .catch(() => {});
  }, []);

  const castVote = async (motionId: string, side: "for" | "against") => {
    if (voted[motionId]) return;
    setVoted((prev) => ({ ...prev, [motionId]: side }));
    playChimeSuccess();
    try {
      const res = await fetch("/api/stances", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ motionId, side }),
      });
      if (res.ok) {
        const data = await res.json();
        setStances(data.stances);
      }
    } catch {}
  };

  if (stances.length === 0) return null;

  return (
    <section className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-1.5 font-mono-data text-xs font-semibold text-[var(--accent-primary)]">
          <MessageSquare className="h-3.5 w-3.5" /> COMMUNITY DEBATES
        </div>
        <h2 className="font-display text-3xl font-bold mt-1">
          Vote on Active Motions &amp; Record a Rebuttal
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {stances.map((m) => {
          const total = Math.max(1, m.forVotes + m.againstVotes);
          const forPct = Math.round((m.forVotes / total) * 100);
          const againstPct = 100 - forPct;
          const myVote = voted[m.id];

          return (
            <GlassCard key={m.id} className="p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-2.5">
                <span className="font-mono-data text-[11px] font-semibold text-[var(--accent-gold)]">
                  {m.tag}
                </span>
                <h3 className="font-display text-lg font-bold leading-snug">
                  &ldquo;{m.motion}&rdquo;
                </h3>
              </div>

              <div className="space-y-3">
                {/* Split Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between font-mono-data text-[11px]">
                    <span className="text-[var(--accent-sage)] font-semibold">For {forPct}%</span>
                    <span className="text-[var(--accent-primary)] font-semibold">
                      Against {againstPct}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[var(--accent-primary-soft)] overflow-hidden">
                    <div
                      className="h-full bg-[#2F7D63] transition-all duration-500"
                      style={{ width: `${forPct}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={!!myVote}
                    onClick={() => void castVote(m.id, "for")}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
                      myVote === "for"
                        ? "bg-[#2F7D63] text-white"
                        : "glass-pill hover:bg-[var(--accent-sage-soft)] disabled:opacity-60"
                    }`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" /> For ({m.forVotes})
                  </button>
                  <button
                    type="button"
                    disabled={!!myVote}
                    onClick={() => void castVote(m.id, "against")}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
                      myVote === "against"
                        ? "bg-[#D95D39] text-white"
                        : "glass-pill hover:bg-[var(--accent-primary-soft)] disabled:opacity-60"
                    }`}
                  >
                    <ThumbsDown className="h-3.5 w-3.5" /> Against ({m.againstVotes})
                  </button>
                </div>

                <Link
                  href={`/speaker-studio?topic=${encodeURIComponent(m.motion)}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline pt-1"
                >
                  Record 30s Rebuttal <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </section>
  );
}
