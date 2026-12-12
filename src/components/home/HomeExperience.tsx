"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  Calendar,
  ChevronDown,
  Compass,
  GraduationCap,
  Layers,
  Mic,
  Play,
  Sparkles,
  Ticket,
  Users,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { CampusPulseExplorer } from "@/components/ui/CampusPulseExplorer";
import {
  SurroundingCarousel3D,
  type SurroundingCardItem,
} from "@/components/ui/SurroundingCarousel3D";
import { useExperience } from "@/components/providers/ExperienceProvider";
import { HOME_FAQS, LIVE_PROJECT_TRACKS, CONTACT_LINKS } from "@/lib/data";
import type { NexusEvent, StatItem, VisitorPersona } from "@/lib/types";

const SURROUNDING_ITEMS: SurroundingCardItem[] = [
  {
    id: "speaker-studio",
    tag: "Practice",
    title: "Speaker Studio & Stage Confidence",
    subtitle: "Build vocal fluency with live pacing diagnostics and zero-judgment peer rooms.",
    image: "/media/stage-speaking.jpg",
    href: "/speaker-studio",
    cta: "Launch Studio",
  },
  {
    id: "hackathon-arena",
    tag: "Compete",
    title: "InteractUp Nexus National Hackathon",
    subtitle: "₹50,000 prize pool + ₹50,000 bonus + internships across campuses.",
    image: "/media/students-collab.jpg",
    href: "/events/interactup-nexus-national-hackathon",
    cta: "Register",
  },
  {
    id: "delhi-immersion",
    tag: "Immersion",
    title: "New Delhi University Immersion",
    subtitle: "2–7 day experiential leadership & market simulations starting ₹3,000/day.",
    image: "/media/delhi-india-gate.jpg",
    href: "/immersion",
    cta: "Explore Immersion",
  },
  {
    id: "live-audits",
    tag: "Execute",
    title: "Pan-India Live Audits & Research",
    subtitle: "Mystery Audits, Stock Audits & Campus Activations across 45+ cities.",
    image: "/media/live-audit.jpg",
    href: "/programs/live-projects",
    cta: "View Tracks",
  },
  {
    id: "startup-launchpad",
    tag: "Launch",
    title: "Startup Launchpad & Co-Founder Match",
    subtitle: "Turn ideas into tested MVPs with peer reviews and venture pitch tracks.",
    image: "/media/startup-pitch.jpg",
    href: "/startup",
    cta: "Open Launchpad",
  },
  {
    id: "campus-chapters",
    tag: "Chapters",
    title: "Official College & Campus Chapters",
    subtitle: "Bring debates, R&D sprints, and internships directly to your campus.",
    image: "/media/campus-auditorium.jpg",
    href: "/colleges",
    cta: "Apply Chapter",
  },
  {
    id: "global-circle",
    tag: "Connect",
    title: "Connect Circles & Mind Nutrients",
    subtitle: "Genuine student friendships, wellness mixers, and invite-only masterminds.",
    image: "/media/delhi-lotus.jpg",
    href: "/matchmaker",
    cta: "Find Your Circle",
  },
];

const STORY_CHAPTERS = [
  {
    id: 0,
    label: "Spark",
    title: "Speak on stage without hesitation.",
    body: "Step into live JAM 2.0 rounds, weekend fluency cohorts capped at 4 members, and the 30-second Speaker Studio—free for every student and young professional.",
    ctaLabel: "Open Speaker Studio",
    ctaHref: "/speaker-studio",
    image: "/media/stage-speaking.jpg",
    caption: "Fluency & Stage Confidence",
  },
  {
    id: 1,
    label: "Connect",
    title: "Build across 45+ campuses and peer circles.",
    body: "Meet peers across Engineering, Medical, Law, Management, Commerce, Arts & Sciences through Connect Circles, city meetups, and official campus chapters.",
    ctaLabel: "Find Your Circle",
    ctaHref: "/matchmaker",
    image: "/media/students-collab.jpg",
    caption: "Pan-India Campus Network",
  },
  {
    id: 2,
    label: "Collaborate",
    title: "Execute real audits, research & Delhi immersions.",
    body: "Move beyond textbooks with Mystery Audits, Stock Audits, youth market research, and 2–7 day experiential University Immersion cohorts in New Delhi.",
    ctaLabel: "Explore Live Projects",
    ctaHref: "/programs/live-projects",
    image: "/media/delhi-india-gate.jpg",
    caption: "Field Execution & Immersion",
  },
  {
    id: 3,
    label: "Prove",
    title: "Turn action into a verifiable track record.",
    body: "Climb the Streak Arena ladder, showcase LinkedIn milestones, and carry verified event passes and speaking outcomes into every interview.",
    ctaLabel: "Open Streak Arena",
    ctaHref: "/streak",
    image: "/media/startup-pitch.jpg",
    caption: "Verified Community Outcomes",
  },
];

const ROLE_CONFIG: Record<
  VisitorPersona,
  {
    label: string;
    pitch: string;
    primaryLabel: string;
    primaryHref: string;
    secondaryLabel: string;
    secondaryHref: string;
  }
> = {
  explorer: {
    label: "All Explorer",
    pitch: "100% free global speaking, leadership, and real-world execution ecosystem.",
    primaryLabel: "Explore Active Events",
    primaryHref: "/events",
    secondaryLabel: "Try Speaker Studio",
    secondaryHref: "/speaker-studio",
  },
  student: {
    label: "Student",
    pitch: "Conquer stage anxiety, join live hackathons & debates, and build a verifiable portfolio.",
    primaryLabel: "Open Speaker Studio",
    primaryHref: "/speaker-studio",
    secondaryLabel: "Find Your Circle",
    secondaryHref: "/matchmaker",
  },
  college: {
    label: "College / Dean",
    pitch: "Launch an official campus chapter or host a 2–7 day New Delhi University Immersion.",
    primaryLabel: "Explore Immersion",
    primaryHref: "/immersion#estimator",
    secondaryLabel: "Apply for Chapter",
    secondaryHref: "/colleges",
  },
  company: {
    label: "Brand / Partner",
    pitch: "Run pan-India Mystery/Stock Audits, youth market research, and national case leagues.",
    primaryLabel: "Partner With Us",
    primaryHref: "/partners",
    secondaryLabel: "Live Projects",
    secondaryHref: "/programs/live-projects",
  },
};

interface HomeExperienceProps {
  events: NexusEvent[];
  stats: { asOf: string; items: StatItem[] };
}

export function HomeExperience({ events, stats }: HomeExperienceProps) {
  const { persona, setPersona, motionMode } = useExperience();
  const [activeChapter, setActiveChapter] = useState<number>(0);
  const [selectedTrackId, setSelectedTrackId] = useState(LIVE_PROJECT_TRACKS[0].id);
  const [hoveredEventIdx, setHoveredEventIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const storyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (motionMode === "lite" || !storyRef.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const triggers: ScrollTrigger[] = [];
    const cards = storyRef.current.querySelectorAll<HTMLElement>("[data-chapter]");
    cards.forEach((el) => {
      const idx = Number(el.dataset.chapter ?? 0);
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top center",
        end: "bottom center",
        onEnter: () => setActiveChapter(idx),
        onEnterBack: () => setActiveChapter(idx),
      });
      triggers.push(st);
    });
    return () => triggers.forEach((t) => t.kill());
  }, [motionMode]);

  const roleInfo = ROLE_CONFIG[persona];
  const selectedTrack =
    LIVE_PROJECT_TRACKS.find((t) => t.id === selectedTrackId) ?? LIVE_PROJECT_TRACKS[0];
  const spotlightEvent = events[hoveredEventIdx] ?? events[0];
  const currentStory = STORY_CHAPTERS[activeChapter] ?? STORY_CHAPTERS[0];

  return (
    <div className="space-y-24 pb-16">
      {/* 1. HERO */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-6 sm:pt-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
        >
          <div className="lg:col-span-7 space-y-6">
            <div className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono-data text-[11px] font-semibold text-[var(--accent-primary)]">
              <Sparkles className="h-3.5 w-3.5" />
              6,000+ MEMBERS · 45+ CAMPUSES · 13 INITIATIVES
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[4rem] font-bold tracking-tight leading-[1.04]">
              You don&apos;t have to be{" "}
              <span className="font-serif-accent italic font-normal text-[var(--accent-primary)]">
                great
              </span>{" "}
              to start, but you have to start to be{" "}
              <span className="text-gradient-aurora">great.</span>
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl leading-relaxed">
              {roleInfo.pitch} Built for Engineering, Medical, Law, Management, Commerce, Arts &amp;
              Sciences students, professionals, and institutional partners.
            </p>

            {/* Role Selector */}
            <div
              className="glass-pill inline-flex flex-wrap gap-1 rounded-2xl p-1.5"
              role="group"
              aria-label="Select your role"
            >
              {(Object.keys(ROLE_CONFIG) as VisitorPersona[]).map((key) => {
                const active = persona === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPersona(key)}
                    className={`relative rounded-xl px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors ${
                      active
                        ? "text-white"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="hero-role-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-[#D95D39]"
                      />
                    )}
                    <span className="relative z-10">{ROLE_CONFIG[key].label}</span>
                  </button>
                );
              })}
            </div>

            {/* Primary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <MagneticButton>
                <Link
                  href={roleInfo.primaryHref}
                  className="btn-primary-warm inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold"
                >
                  {roleInfo.primaryLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </MagneticButton>
              <Link
                href={roleInfo.secondaryHref}
                className="glass-pill inline-flex items-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold hover:bg-[var(--surface-subtle)] transition"
              >
                {roleInfo.secondaryLabel}
              </Link>
              <a
                href={CONTACT_LINKS.whatsappCommunity}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-mono-data font-semibold text-[var(--accent-sage)] hover:underline px-2 py-2"
              >
                WhatsApp Community ↗
              </a>
            </div>
          </div>

          {/* Live Stage Video Reel */}
          <div className="lg:col-span-5">
            <GlassCard strong className="p-3 rounded-[2rem] shadow-2xl">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.5rem]">
                <video
                  src="/media/collab-clip.webm"
                  poster="/media/stage-speaking.jpg"
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white space-y-1">
                  <div className="font-display text-lg font-bold leading-snug">
                    Hackathons, Debates &amp; Pan-India Cohorts
                  </div>
                  <div className="flex items-center justify-between text-xs text-white/85">
                    <span>45+ Campuses · 13 Initiatives</span>
                    <Link
                      href="/events#gallery"
                      className="inline-flex items-center gap-1 font-semibold text-white hover:underline"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" /> Watch Gallery
                    </Link>
                  </div>
                </div>
              </div>
            </GlassCard>
          </div>
        </motion.div>
      </section>

      {/* 2. SURROUNDING EXPERIENCE RING */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <h2 className="font-display text-3xl sm:text-4xl font-bold">
            Explore InteractUp
          </h2>
          <Link
            href="/programs"
            className="text-sm font-semibold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
          >
            All 13 Programs <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <SurroundingCarousel3D items={SURROUNDING_ITEMS} />
      </section>

      {/* 3. FOUR OUTCOMES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
        <h2 className="font-display text-3xl sm:text-4xl font-bold">
          Practice. Participate. Partner. Prove.
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Link href="/speaker-studio" className="lg:col-span-6 group block">
            <GlassCard strong className="p-8 h-full flex flex-col justify-between">
              <div className="space-y-4">
                <div className="h-12 w-12 rounded-2xl bg-[var(--accent-primary-soft)] border border-[#D95D39]/25 flex items-center justify-center">
                  <Mic className="h-6 w-6 text-[var(--accent-primary)]" />
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold">
                  Speaker Studio
                </h3>
                <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                  Impromptu 30-second prompts with real-time pacing, filler-word tracking, and
                  speech diagnostics—free and private in your browser.
                </p>
              </div>
              <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-primary)] group-hover:translate-x-1 transition-transform">
                Open Speaker Studio <ArrowRight className="h-4 w-4" />
              </div>
            </GlassCard>
          </Link>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[
              {
                icon: Calendar,
                title: "Events & Debates",
                desc: "Register for National Hackathons, Turncoat Debates & Case Leagues.",
                href: "/events",
                color: "text-[var(--accent-sage)]",
                bg: "bg-[var(--accent-sage-soft)]",
              },
              {
                icon: Building2,
                title: "University Immersion",
                desc: "Customizable 2–7 day New Delhi cohorts and Campus Chapters.",
                href: "/immersion",
                color: "text-[var(--accent-gold)]",
                bg: "bg-[var(--accent-gold-soft)]",
              },
            ].map((p) => {
              const Icon = p.icon;
              return (
                <Link key={p.title} href={p.href} className="group block">
                  <GlassCard className="p-6 h-full flex flex-col justify-between">
                    <div>
                      <div className={`h-11 w-11 rounded-2xl ${p.bg} flex items-center justify-center mb-4`}>
                        <Icon className={`h-5 w-5 ${p.color}`} />
                      </div>
                      <h3 className="font-display text-xl font-bold">{p.title}</h3>
                      <p className="text-xs text-[var(--text-secondary)] mt-2 leading-relaxed">
                        {p.desc}
                      </p>
                    </div>
                    <div className={`mt-4 inline-flex items-center gap-1 text-xs font-semibold ${p.color}`}>
                      Explore <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </GlassCard>
                </Link>
              );
            })}

            <Link href="/streak" className="sm:col-span-2 group block">
              <GlassCard className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="h-11 w-11 rounded-2xl bg-[var(--accent-gold-soft)] flex items-center justify-center shrink-0">
                    <Award className="h-5 w-5 text-[var(--accent-gold)]" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold">
                      Streak Arena &amp; Nexus Pass
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Climb Bronze II to Gold I and share verified community milestones.
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-gold)] shrink-0">
                  Open Arena <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </GlassCard>
            </Link>
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE STORY STAGE (MATCHING PHOTOGRAPHY + TRANSITIONS) */}
      <section ref={storyRef} className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-4">
            <h2 className="font-display text-3xl sm:text-4xl font-bold">
              How InteractUp Works
            </h2>

            <GlassCard strong className="overflow-hidden rounded-3xl">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStory.id}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.35 }}
                  className="relative h-72 sm:h-80 w-full overflow-hidden"
                >
                  <img
                    src={currentStory.image}
                    alt={currentStory.caption}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 text-white space-y-1">
                    <span className="font-mono-data text-[11px] uppercase tracking-wider text-white/80">
                      {currentStory.label}
                    </span>
                    <div className="font-display text-xl font-bold">{currentStory.caption}</div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </GlassCard>
          </div>

          <div className="lg:col-span-7 space-y-5">
            {STORY_CHAPTERS.map((chap) => {
              const isCurrent = activeChapter === chap.id;
              return (
                <div
                  key={chap.id}
                  data-chapter={chap.id}
                  onClick={() => setActiveChapter(chap.id)}
                  className="cursor-pointer"
                >
                  <GlassCard
                    strong={isCurrent}
                    className={`p-7 transition-all ${
                      isCurrent ? "border-[#D95D39]/45" : "opacity-75 hover:opacity-100"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <span className="font-mono-data text-xs font-semibold text-[var(--accent-primary)]">
                        {chap.label}
                      </span>
                      <span className="text-xs text-[var(--text-muted)]">{chap.caption}</span>
                    </div>
                    <h3 className="font-display text-2xl font-bold">{chap.title}</h3>
                    <p className="text-sm sm:text-base text-[var(--text-secondary)] mt-2.5 leading-relaxed">
                      {chap.body}
                    </p>
                    <div className="mt-4">
                      <Link
                        href={chap.ctaHref}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-primary)] hover:underline"
                      >
                        {chap.ctaLabel} <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </GlassCard>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. ACTIVE COMPETITIONS & LIVE PASS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <h2 className="font-display text-3xl sm:text-4xl font-bold">
            Active Competitions &amp; Arenas
          </h2>
          <Link
            href="/events"
            className="glass-pill rounded-full px-4 py-2 text-xs font-semibold hover:bg-[var(--surface-subtle)] inline-flex items-center gap-1.5"
          >
            All Events ({events.length}) <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 space-y-3">
            {events.slice(0, 4).map((evt, idx) => {
              const active = idx === hoveredEventIdx;
              return (
                <div
                  key={evt.id}
                  onMouseEnter={() => setHoveredEventIdx(idx)}
                  onClick={() => setHoveredEventIdx(idx)}
                  className="cursor-pointer"
                >
                  <GlassCard
                    strong={active}
                    className={`p-5 transition ${active ? "border-[#D95D39]/45" : ""}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="font-mono-data text-[11px] text-[var(--accent-primary)]">
                          {evt.category} · {evt.mode}
                        </div>
                        <h3 className="font-display text-lg font-bold mt-0.5">{evt.title}</h3>
                      </div>
                      <Link
                        href={`/events/${evt.slug}`}
                        className="rounded-full border border-[var(--glass-border)] px-3.5 py-1.5 text-xs font-semibold hover:bg-[var(--accent-primary)] hover:text-white transition"
                      >
                        Register →
                      </Link>
                    </div>
                  </GlassCard>
                </div>
              );
            })}
          </div>

          {spotlightEvent && (
            <div className="lg:col-span-5">
              <GlassCard strong className="p-7 h-full flex flex-col justify-between border-[#B7791F]/35">
                <div className="space-y-4">
                  <div className="flex items-center justify-between font-mono-data text-xs">
                    <span className="inline-flex items-center gap-1.5 text-[var(--accent-gold)] font-semibold">
                      <Ticket className="h-4 w-4" /> EVENT DETAILS
                    </span>
                    <span className="text-[var(--text-muted)]">{spotlightEvent.dateLabel}</span>
                  </div>
                  <h3 className="font-display text-2xl font-bold leading-snug">
                    {spotlightEvent.title}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {spotlightEvent.summary}
                  </p>
                  {spotlightEvent.prizeOrReward && (
                    <div className="rounded-2xl bg-[var(--accent-gold-soft)] border border-[#B7791F]/25 px-4 py-2.5 text-xs font-semibold text-[var(--accent-gold)]">
                      {spotlightEvent.prizeOrReward}
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-4 border-t border-[var(--glass-border)] flex items-center justify-between">
                  <span className="font-mono-data text-xs text-[var(--text-muted)]">
                    {spotlightEvent.registeredCount} registered
                  </span>
                  <Link
                    href={`/events/${spotlightEvent.slug}`}
                    className="btn-primary-warm rounded-full px-5 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    Reserve Spot <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </GlassCard>
            </div>
          )}
        </div>
      </section>

      {/* 6. PAN-INDIA LIVE PROJECTS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <h2 className="font-display text-3xl sm:text-4xl font-bold">
            Live Projects Across 45+ Cities
          </h2>
          <Link
            href="/programs/live-projects"
            className="text-sm font-semibold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
          >
            All Live Projects <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {LIVE_PROJECT_TRACKS.map((track) => {
              const active = track.id === selectedTrackId;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => setSelectedTrackId(track.id)}
                  className={`text-left rounded-2xl p-5 transition-all glass-panel ${
                    active ? "border-[#D95D39]/55 bg-[var(--accent-primary-soft)]" : "hover:bg-[var(--surface-subtle)]"
                  }`}
                >
                  <div className="font-mono-data text-[11px] text-[var(--accent-primary)] font-semibold mb-1">
                    {track.tag}
                  </div>
                  <div className="font-display text-lg font-bold">{track.title}</div>
                  <div className="text-xs text-[var(--text-secondary)] mt-1 line-clamp-2">
                    {track.summary}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-5">
            <GlassCard strong interactive={false} className="p-7 h-full flex flex-col justify-between">
              <div className="space-y-4">
                <span className="inline-block rounded-full bg-[var(--accent-primary-soft)] border border-[#D95D39]/25 px-3 py-1 font-mono-data text-xs font-semibold text-[var(--accent-primary)]">
                  {selectedTrack.tag}
                </span>
                <h3 className="font-display text-2xl font-bold">{selectedTrack.title}</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {selectedTrack.summary}
                </p>
                <div className="space-y-2 pt-2">
                  <div className="font-mono-data text-xs uppercase tracking-wider text-[var(--accent-sage)] font-semibold">
                    Key Deliverables
                  </div>
                  <ul className="space-y-1.5 text-sm">
                    {selectedTrack.deliverables.map((d) => (
                      <li key={d} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-sage)]" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-[var(--glass-border)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">Ideal For:</strong>{" "}
                  {selectedTrack.idealFor}
                </div>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/partners"
                  className="btn-primary-warm inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
                >
                  Commission Track <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/committee"
                  className="glass-pill rounded-full px-4 py-2.5 text-xs font-semibold"
                >
                  Meet Committees
                </Link>
              </div>
            </GlassCard>
          </div>
        </div>
      </section>

      {/* 7. VERIFIED STATS & INSTITUTIONAL SPLIT */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
        <GlassCard interactive={false} className="p-8 sm:p-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-8">
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              Ecosystem Scale &amp; Reach
            </h2>
            <span className="font-mono-data text-xs text-[var(--text-muted)]">
              {stats.asOf}
            </span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.items.map((st) => (
              <div key={st.id} className="space-y-1">
                <div className="font-display text-3xl sm:text-4xl font-bold text-gradient-aurora">
                  {st.value}
                </div>
                <div className="text-sm font-semibold">{st.label}</div>
                <div className="text-xs text-[var(--text-secondary)]">{st.note}</div>
              </div>
            ))}
          </div>
        </GlassCard>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <GlassCard strong className="overflow-hidden flex flex-col justify-between">
            <div className="relative h-44 w-full overflow-hidden">
              <img
                src="/media/campus-auditorium.jpg"
                alt="University campus auditorium and immersion"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
              <div className="absolute bottom-3 left-5 inline-flex items-center gap-2 font-mono-data text-xs text-white font-semibold">
                <GraduationCap className="h-4 w-4" /> UNIVERSITIES &amp; COLLEGES
              </div>
            </div>
            <div className="p-7 space-y-4">
              <h3 className="font-display text-2xl font-bold">
                University Immersion (New Delhi) &amp; Campus Chapters
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Customizable 2–7 day Delhi experiential bootcamps (starting at ₹3,000/student/day)
                or year-round campus chapters with competitions, R&amp;D, and live project access.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/immersion"
                  className="btn-primary-warm rounded-full px-5 py-2.5 text-xs font-semibold"
                >
                  Open Immersion &amp; Estimator
                </Link>
                <Link
                  href="/colleges"
                  className="glass-pill rounded-full px-4 py-2.5 text-xs font-semibold"
                >
                  Apply for Chapter
                </Link>
              </div>
            </div>
          </GlassCard>

          <GlassCard strong className="overflow-hidden flex flex-col justify-between">
            <div className="relative h-44 w-full overflow-hidden">
              <img
                src="/media/startup-pitch.jpg"
                alt="Startup pitch and corporate collaborations"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
              <div className="absolute bottom-3 left-5 inline-flex items-center gap-2 font-mono-data text-xs text-white font-semibold">
                <Briefcase className="h-4 w-4" /> COMPANIES &amp; FOUNDERS
              </div>
            </div>
            <div className="p-7 space-y-4">
              <h3 className="font-display text-2xl font-bold">
                Pan-India Live Audits, Campus Reach &amp; Startup Launchpad
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Deploy trained student teams across 45+ cities for field audits and youth research,
                sponsor national case leagues, or pitch inside Startup Launchpad.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/partners"
                  className="btn-primary-warm rounded-full px-5 py-2.5 text-xs font-semibold"
                >
                  Partner With InteractUp
                </Link>
                <Link
                  href="/startup"
                  className="glass-pill rounded-full px-4 py-2.5 text-xs font-semibold"
                >
                  Startup Launchpad
                </Link>
              </div>
            </div>
          </GlassCard>
        </div>
      </section>

      {/* 8. REGIONAL CHAPTERS & HUBS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
        <h2 className="font-display text-3xl font-bold">
          Regional Chapters &amp; City Hubs
        </h2>
        <CampusPulseExplorer />
      </section>

      {/* 9. FAQ */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 space-y-6">
        <h2 className="font-display text-3xl font-bold text-center">
          Frequently Asked Questions
        </h2>

        <div className="space-y-3">
          {HOME_FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <GlassCard key={faq.q} interactive={false} className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 p-5 text-left font-display font-semibold"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 transition-transform ${
                      isOpen ? "rotate-180 text-[var(--accent-primary)]" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-sm text-[var(--text-secondary)] leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </GlassCard>
            );
          })}
        </div>

        <div className="flex flex-wrap justify-center gap-5 pt-2 text-sm">
          <Link href="/contact" className="text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1">
            <Layers className="h-4 w-4" /> Contact Support
          </Link>
          <Link href="/committee" className="text-[var(--accent-sage)] hover:underline inline-flex items-center gap-1">
            <Users className="h-4 w-4" /> Core Committee
          </Link>
          <Link href="/matchmaker" className="text-[var(--accent-gold)] hover:underline inline-flex items-center gap-1">
            <Compass className="h-4 w-4" /> Circle Matchmaker
          </Link>
        </div>
      </section>
    </div>
  );
}
