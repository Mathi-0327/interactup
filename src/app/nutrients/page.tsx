import React from "react";
import Link from "next/link";
import { ArrowRight, BrainCircuit } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";

export const metadata = {
  title: "Mind Nutrients — Peer Intellectual Hub",
  description: "Invite-only weekly batches of 6–7 student builders teaching 10-minute frameworks.",
};

export default function MindNutrientsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 space-y-10">
      <div className="glass-panel-strong rounded-3xl p-8 sm:p-10 space-y-4">
        <div className="inline-flex items-center gap-2 font-mono-data text-xs text-[var(--accent-primary)]">
          <BrainCircuit className="h-4 w-4" /> PEER INTELLECTUAL HUB · BATCHES OF 6–7 BUILDERS
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold">Mind Nutrients</h1>
        <p className="text-[var(--text-secondary)] max-w-2xl leading-relaxed">
          An invite-only peer-learning discipline where small cohorts research deep topics
          independently and distill them into crisp 10-minute teach-back frameworks.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {[
          {
            title: "AI Workflows & Applied Tech",
            desc: "Hands-on teardowns of agentic tooling, prompt reliability, and shipping real systems.",
          },
          {
            title: "Financial Valuation & Markets",
            desc: "Company unit economics, capital allocation, and sector deep dives.",
          },
          {
            title: "Law, Policy & Governance",
            desc: "Constitutional debates, tech regulation, and regulatory strategy.",
          },
          {
            title: "Healthcare & Deep Systems",
            desc: "Cross-disciplinary breakdowns from medical, biotech, and operations peers.",
          },
        ].map((track) => (
          <GlassCard key={track.title} className="p-6 space-y-2">
            <h2 className="font-display text-xl font-bold">{track.title}</h2>
            <p className="text-sm text-[var(--text-secondary)]">{track.desc}</p>
          </GlassCard>
        ))}
      </div>

      <GlassCard strong interactive={false} className="p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold">Request Invite Allocation</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Active participants in Valuation Vanguard, Speaker Studio, or Circle Matchmaker receive
            priority batch invites.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-xl bg-[#D95D39] px-5 py-3 text-sm font-semibold text-white"
          >
            Request Invite <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}
