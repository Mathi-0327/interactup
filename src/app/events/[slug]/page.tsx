import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, MapPin, ShieldCheck, Users } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { EventRegisterPanel } from "@/components/events/EventRegisterPanel";
import { getSessionPayload } from "@/lib/auth";
import { getEventBySlug, listUserRegistrations } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event || event.status !== "published") notFound();

  const session = await getSessionPayload();
  const userRegs = session ? await listUserRegistrations(session.userId) : [];
  const existingRegistration =
    userRegs.find((r) => r.eventId === event.id && r.status === "registered") ?? null;

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 space-y-8">
      <Link
        href="/events"
        className="inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Events
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <GlassCard strong interactive={false} className="p-8 space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono-data">
              <span className="rounded-full bg-[var(--accent-primary-soft)] border border-[#D95D39]/25 px-3 py-1 text-[var(--accent-primary)]">
                {event.category}
              </span>
              <span className="rounded-full border border-[var(--glass-border)] px-3 py-1">
                {event.mode}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold">{event.title}</h1>
            <p className="text-[var(--text-secondary)] leading-relaxed">{event.summary}</p>

            {event.prizeOrReward && (
              <div className="rounded-2xl bg-[var(--accent-gold-soft)] border border-[#B7791F]/30 p-4 text-sm text-[var(--accent-gold)] font-medium">
                Reward / Outcome: {event.prizeOrReward}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-sm">
              <div className="flex items-start gap-2.5">
                <Calendar className="h-4 w-4 text-[var(--accent-primary)] mt-0.5" />
                <div>
                  <div className="font-mono-data text-[11px] text-[var(--text-secondary)]">DATE</div>
                  <div className="font-medium">{event.dateLabel}</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[var(--accent-primary)] mt-0.5" />
                <div>
                  <div className="font-mono-data text-[11px] text-[var(--text-secondary)]">VENUE</div>
                  <div className="font-medium">{event.venue}</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Users className="h-4 w-4 text-[var(--accent-primary)] mt-0.5" />
                <div>
                  <div className="font-mono-data text-[11px] text-[var(--text-secondary)]">CAPACITY</div>
                  <div className="font-medium">
                    {event.registeredCount} registered
                    {event.capacity ? ` / ${event.capacity} seats` : ""}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="h-4 w-4 text-[var(--accent-sage)] mt-0.5" />
                <div>
                  <div className="font-mono-data text-[11px] text-[var(--text-secondary)]">
                    ELIGIBILITY
                  </div>
                  <div className="font-medium">{event.eligibility}</div>
                </div>
              </div>
            </div>
          </GlassCard>
        </div>

        <div className="lg:col-span-5">
          <EventRegisterPanel event={event} existingRegistration={existingRegistration} />
        </div>
      </div>
    </div>
  );
}
