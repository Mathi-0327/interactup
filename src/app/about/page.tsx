import React from "react";
import Link from "next/link";
import { ArrowRight, Globe2, HeartHandshake, ShieldCheck } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { getSiteConfig } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "About & Impact Report",
  description: "InteractUp's mission, verified ecosystem reach, and institutional impact pillars.",
};

export default async function AboutPage() {
  const { stats } = await getSiteConfig();

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-12">
      <div className="glass-panel-strong rounded-3xl p-8 sm:p-12 space-y-4">
        <div className="font-mono-data text-xs uppercase tracking-widest text-[var(--accent-primary)]">
          ABOUT INTERACTUP NEXUS
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold">
          Turning community energy into{" "}
          <span className="font-serif-accent italic font-normal text-[var(--accent-primary)]">
            discoverable, verifiable outcomes.
          </span>
        </h1>
        <p className="text-[var(--text-secondary)] max-w-3xl leading-relaxed">
          InteractUp started with a clear promise: keep public speaking and leadership practice
          100% free for every student and young professional, while connecting campuses and companies
          through meaningful real-world execution.
        </p>
      </div>

      <GlassCard interactive={false} className="p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-bold">Institutional Impact Snapshot</h2>
          <span className="font-mono-data text-xs text-[var(--text-secondary)]">
            {stats.asOf}
          </span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.items.map((st) => (
            <div key={st.id} className="space-y-1">
              <div className="font-display text-3xl font-bold text-gradient-aurora">{st.value}</div>
              <div className="text-sm font-semibold">{st.label}</div>
              <div className="text-xs text-[var(--text-secondary)]">{st.note}</div>
            </div>
          ))}
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            icon: Globe2,
            title: "Inclusive Across Disciplines",
            desc: "Uniting Engineering, Medical, Law, Management, Commerce, Arts & Sciences peers in one zero-ego space.",
          },
          {
            icon: HeartHandshake,
            title: "Tier-2 & Tier-3 Empowerment",
            desc: "Focused outreach coaching 850+ students beyond metro hubs with confidence, fluency, and live case exposure.",
          },
          {
            icon: ShieldCheck,
            title: "Transparent & Verified",
            desc: "Every registration, institutional enquiry, and practice metric is stored cleanly without dark patterns.",
          },
        ].map((p) => {
          const Icon = p.icon;
          return (
            <GlassCard key={p.title} className="p-6 space-y-3">
              <Icon className="h-6 w-6 text-[var(--accent-primary)]" />
              <h3 className="font-display text-xl font-bold">{p.title}</h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{p.desc}</p>
            </GlassCard>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/committee" className="rounded-xl bg-[#D95D39] px-5 py-3 text-sm font-semibold text-white inline-flex items-center gap-2">
          Meet Core Committee <ArrowRight className="h-4 w-4" />
        </Link>
        <Link href="/contact" className="glass-pill rounded-xl px-5 py-3 text-sm font-semibold">
          Contact Us
        </Link>
      </div>
    </div>
  );
}
