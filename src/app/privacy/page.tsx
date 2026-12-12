import React from "react";
import { GlassCard } from "@/components/ui/GlassCard";

export const metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
      <GlassCard interactive={false} className="p-8 sm:p-10 space-y-4">
        <h1 className="font-display text-3xl font-bold">Privacy Policy</h1>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          InteractUp Nexus minimizes personal data collection to only what is needed for event
          registration, campus chapter applications, corporate enquiries, and optional member
          dashboards (name, email, college/organization, and role).
        </p>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          Microphone audio inside the 30-Second Speaker Studio is processed locally inside your
          browser and is never uploaded to a server. Only derived word/pacing metrics are saved if
          you are signed in.
        </p>
      </GlassCard>
    </div>
  );
}
