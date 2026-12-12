import React from "react";
import { GlassCard } from "@/components/ui/GlassCard";

export const metadata = { title: "Terms of Use" };

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
      <GlassCard interactive={false} className="p-8 sm:p-10 space-y-4">
        <h1 className="font-display text-3xl font-bold">Terms of Use</h1>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          InteractUp community circles, Speaker Studio drills, and peer sessions are governed by
          mutual respect, constructive feedback, and zero harassment. University Immersion pricing
          estimates generated online are indicative planning figures until confirmed via a formal
          institutional proposal.
        </p>
      </GlassCard>
    </div>
  );
}
