"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, Sparkles, Users } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { playGlassClick } from "@/lib/sound";

const CITY_HUBS = [
  {
    id: "delhi",
    city: "New Delhi · NCR",
    badge: "Flagship Immersion Hub",
    campuses: "14+ Campuses",
    image: "/media/delhi-india-gate.jpg",
    highlights: ["University Immersion 2–7 Day Cohorts", "Delhi Market Challenge", "Core Operations Office"],
    ctaHref: "/immersion",
    ctaLabel: "Explore Delhi Immersion",
  },
  {
    id: "bangalore",
    city: "Bengaluru",
    badge: "Connect Circle & Tech Hub",
    campuses: "9+ Campuses",
    image: "/media/students-collab.jpg",
    highlights: ["City Chapter Wellness Mixers", "Product & AI Teardowns", "Startup Co-Founder Circles"],
    ctaHref: "/events",
    ctaLabel: "Join City Mixers",
  },
  {
    id: "pune-mumbai",
    city: "Pune & Mumbai",
    badge: "Finance & Case Hub",
    campuses: "8+ Campuses",
    image: "/media/startup-pitch.jpg",
    highlights: ["Valuation Vanguard Sprints", "Corporate Live Audits", "Management Case Leagues"],
    ctaHref: "/programs/live-projects",
    ctaLabel: "Inspect Live Audits",
  },
  {
    id: "south-chapters",
    city: "Chennai & South Chapters",
    badge: "Engineering & Speaking Hub",
    campuses: "7+ Campuses",
    image: "/media/campus-auditorium.jpg",
    highlights: ["Turncoat & Parliamentary Debates", "R&D Campus Integration", "Hackathon Builder Squads"],
    ctaHref: "/colleges#apply",
    ctaLabel: "Apply for Chapter",
  },
  {
    id: "tier-2-3",
    city: "Tier-2 & Tier-3 Network",
    badge: "850+ Students Coached",
    campuses: "Pan-India Reach",
    image: "/media/stage-speaking.jpg",
    highlights: ["Free 4-Person Fluency Chapters", "InteractUp Social School Drives", "Equal Stage Access"],
    ctaHref: "/committee",
    ctaLabel: "Explore Social Outreach",
  },
];

export function CampusPulseExplorer() {
  const [activeId, setActiveId] = useState(CITY_HUBS[0].id);
  const active = CITY_HUBS.find((h) => h.id === activeId) ?? CITY_HUBS[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-5 space-y-2.5">
        {CITY_HUBS.map((hub) => {
          const isSelected = hub.id === activeId;
          return (
            <button
              key={hub.id}
              type="button"
              onClick={() => {
                playGlassClick();
                setActiveId(hub.id);
              }}
              className={`w-full text-left rounded-2xl p-4 transition-all glass-panel flex items-center justify-between gap-3 ${
                isSelected ? "border-[#D95D39]/55 bg-[var(--accent-primary-soft)]" : "hover:bg-[var(--surface-subtle)]"
              }`}
            >
              <div>
                <div className="font-mono-data text-[10px] font-semibold text-[var(--accent-primary)]">
                  {hub.badge}
                </div>
                <div className="font-display text-lg font-bold">{hub.city}</div>
              </div>
              <span className="rounded-full border border-[var(--glass-border)] px-3 py-1 font-mono-data text-[11px] text-[var(--text-secondary)]">
                {hub.campuses}
              </span>
            </button>
          );
        })}
      </div>

      <div className="lg:col-span-7">
        <GlassCard strong className="overflow-hidden h-full flex flex-col justify-between">
          <div className="relative h-52 w-full overflow-hidden">
            <img src={active.image} alt={active.city} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between text-white">
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono-data text-[11px] text-white/90">
                  <MapPin className="h-3.5 w-3.5" /> {active.badge}
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold">{active.city}</h3>
              </div>
              <span className="rounded-full bg-white/90 px-3 py-1 font-mono-data text-xs font-bold text-[#1C1917]">
                {active.campuses}
              </span>
            </div>
          </div>

          <div className="p-6 sm:p-7 space-y-4">
            <div className="font-mono-data text-xs text-[var(--accent-sage)] font-semibold flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> ACTIVE HUB TRACKS
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {active.highlights.map((h) => (
                <div
                  key={h}
                  className="rounded-xl border border-[var(--glass-border)] bg-[var(--surface-subtle)] p-3 text-xs font-medium"
                >
                  {h}
                </div>
              ))}
            </div>
            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <Link
                href={active.ctaHref}
                className="btn-primary-warm inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
              >
                {active.ctaLabel} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] font-mono-data">
                <Users className="h-3.5 w-3.5" /> 45+ Total Campus Reach
              </span>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
