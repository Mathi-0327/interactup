import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, MapPin } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { LIVE_PROJECT_TRACKS } from "@/lib/data";

export const metadata = {
  title: "Pan-India Live Projects",
  description:
    "Mystery Audits, Fixed Asset Audits, Stock Audits, Youth Market Research, and Campus Activation across 45+ cities.",
};

export default function LiveProjectsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-10">
      <div className="glass-panel-strong rounded-3xl p-8 sm:p-10 space-y-4">
        <div className="inline-flex items-center gap-2 font-mono-data text-xs text-[var(--accent-primary)]">
          <MapPin className="h-4 w-4" /> PAN-INDIA EXECUTION · 45+ CITIES & CAMPUSES
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold">
          Hands-On Live Projects Beyond Textbooks
        </h1>
        <p className="text-[var(--text-secondary)] max-w-2xl leading-relaxed">
          Students gain verified real-world execution experience while companies deploy agile,
          trained teams for physical audits, field consumer research, and campus activations.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/partners"
            className="inline-flex items-center gap-2 rounded-xl bg-[#D95D39] px-5 py-3 text-sm font-semibold text-white hover:bg-[#C24B28]"
          >
            Commission a Live Project <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/committee"
            className="glass-pill rounded-xl px-5 py-3 text-sm font-semibold"
          >
            Meet National Committees
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {LIVE_PROJECT_TRACKS.map((track) => (
          <GlassCard key={track.id} className="p-7 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-[var(--accent-primary-soft)] border border-[#D95D39]/25 px-3 py-1 font-mono-data text-xs text-[var(--accent-primary)]">
                {track.tag}
              </span>
              <span className="font-mono-data text-[11px] text-[var(--text-secondary)]">
                {track.metricsPreview}
              </span>
            </div>
            <h2 className="font-display text-2xl font-bold">{track.title}</h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{track.summary}</p>
            <div className="space-y-2 pt-2">
              <div className="font-mono-data text-xs uppercase tracking-wider text-[var(--accent-primary)]">
                Deliverables
              </div>
              {track.deliverables.map((d) => (
                <div key={d} className="flex items-center gap-2 text-sm">
                  <CheckCircle2 className="h-4 w-4 text-[var(--accent-sage)] shrink-0" />
                  <span>{d}</span>
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-[var(--glass-border)] text-xs text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">Ideal For:</strong> {track.idealFor}
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
