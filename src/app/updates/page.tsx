import React from "react";
import Link from "next/link";
import { ArrowRight, Bell } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { getSiteConfig } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Updates & Announcements",
  description: "Latest InteractUp cohort slots, hackathons, and community milestones.",
};

export default async function UpdatesPage() {
  const { announcements } = await getSiteConfig();

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 space-y-8">
      <div className="glass-panel-strong rounded-3xl p-8 sm:p-10 space-y-3">
        <div className="inline-flex items-center gap-2 font-mono-data text-xs text-[var(--accent-primary)]">
          <Bell className="h-4 w-4" /> LIVE HUB CONSOLE · ANNOUNCEMENTS
        </div>
        <h1 className="font-display text-4xl font-bold">Community Updates & News</h1>
      </div>

      <div className="space-y-5">
        {announcements.map((a) => (
          <GlassCard key={a.id} className="p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-3 font-mono-data text-xs">
                <span className="rounded-full bg-[var(--accent-primary-soft)] border border-[#D95D39]/25 px-2.5 py-0.5 text-[var(--accent-primary)]">
                  {a.category}
                </span>
                <span className="text-[var(--text-secondary)]">{a.dateLabel}</span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold">{a.title}</h2>
              <p className="text-sm text-[var(--text-secondary)] max-w-2xl">{a.summary}</p>
            </div>
            <Link
              href={a.ctaHref}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#D95D39] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#C24B28]"
            >
              {a.ctaLabel} <ArrowRight className="h-4 w-4" />
            </Link>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
