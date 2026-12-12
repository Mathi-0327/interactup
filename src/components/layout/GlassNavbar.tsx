"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Accessibility,
  ArrowRight,
  ChevronDown,
  Eye,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  Moon,
  Play,
  Search,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Type,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useAuth } from "@/components/providers/AuthProvider";
import { useExperience } from "@/components/providers/ExperienceProvider";
import { INITIATIVES } from "@/lib/data";
import type { VisitorPersona } from "@/lib/types";

const PRIMARY_NAV = [
  { href: "/programs", label: "Programs" },
  { href: "/events", label: "Events" },
  { href: "/immersion", label: "Immersion" },
  { href: "/speaker-studio", label: "Speaker Studio" },
  { href: "/colleges", label: "Colleges" },
  { href: "/partners", label: "Partners" },
];

const MORE_LINKS = [
  { href: "/matchmaker", label: "Circle Matchmaker", desc: "Find your ideal peer community" },
  { href: "/streak", label: "Streak Arena", desc: "Rank ladder, pass & LinkedIn builder" },
  { href: "/programs/live-projects", label: "Live Projects", desc: "Audits, research & campus activations" },
  { href: "/committee", label: "Core Committee", desc: "2026–27 leadership & volunteering" },
  { href: "/startup", label: "Startup Launchpad", desc: "MVP reviews & co-founder matching" },
  { href: "/nutrients", label: "Mind Nutrients", desc: "Invite-only peer learning circles" },
  { href: "/updates", label: "Announcements", desc: "Latest cohort & community news" },
  { href: "/about", label: "About InteractUp", desc: "Mission, scale & impact" },
  { href: "/contact", label: "Contact & FAQ", desc: "Support desk & direct channels" },
];

const PERSONAS: { id: VisitorPersona; label: string }[] = [
  { id: "explorer", label: "All Explorer" },
  { id: "student", label: "Student" },
  { id: "college", label: "College / Dean" },
  { id: "company", label: "Brand / Partner" },
];

export function GlassNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const {
    theme,
    motionMode,
    textScale,
    highContrast,
    soundEnabled,
    persona,
    toggleTheme,
    toggleMotionMode,
    toggleTextScale,
    toggleHighContrast,
    toggleSound,
    setPersona,
  } = useExperience();

  const [scrolled, setScrolled] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMoreOpen(false);
    setMobileOpen(false);
    setSearchOpen(false);
    setSettingsOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (e.key === "Escape") {
        setMoreOpen(false);
        setMobileOpen(false);
        setSearchOpen(false);
        setSettingsOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const replayIntro = () => {
    try {
      sessionStorage.removeItem("iu_intro_seen_v2");
      window.location.reload();
    } catch {}
  };

  const searchResults = query.trim()
    ? [
        ...PRIMARY_NAV.map((p) => ({
          title: p.label,
          subtitle: "Main section",
          href: p.href,
          kind: "Page",
        })),
        ...MORE_LINKS.map((l) => ({
          title: l.label,
          subtitle: l.desc,
          href: l.href,
          kind: "Page",
        })),
        ...INITIATIVES.map((i) => ({
          title: i.title,
          subtitle: i.tagline,
          href: `/programs?select=${i.slug}`,
          kind: "Program",
        })),
      ].filter(
        (item) =>
          item.title.toLowerCase().includes(query.toLowerCase()) ||
          item.subtitle.toLowerCase().includes(query.toLowerCase())
      )
    : MORE_LINKS.slice(0, 5).map((l) => ({
        title: l.label,
        subtitle: l.desc,
        href: l.href,
        kind: "Quick Link",
      }));

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[120] focus:rounded-full focus:bg-[#D95D39] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled ? "py-2.5" : "py-4"
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <nav
            aria-label="Primary Navigation"
            className="glass-panel-strong flex items-center justify-between rounded-full px-3.5 sm:px-5 py-2"
          >
            {/* Brand */}
            <Link
              href="/"
              className="flex items-center gap-2.5 font-display text-sm sm:text-base font-bold tracking-tight pl-1"
            >
              <BrandLogo className="h-8 w-8" />
              <span className="flex flex-col leading-none">
                <span>INTERACTUP</span>
                <span className="font-mono-data text-[9.5px] tracking-[0.22em] text-[var(--accent-primary)]">
                  NEXUS
                </span>
              </span>
            </Link>

            {/* Standard Clean Menu */}
            <div className="hidden lg:flex items-center gap-1">
              {PRIMARY_NAV.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== "/" && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? "text-white"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#D95D39] shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </Link>
                );
              })}

              {/* More Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMoreOpen((o) => !o)}
                  aria-expanded={moreOpen}
                  className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                    moreOpen
                      ? "bg-[var(--surface-subtle)] text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <span>More</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      moreOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {moreOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.16 }}
                      className="glass-panel-strong !bg-[var(--bg-surface)] absolute right-0 mt-3 w-[540px] rounded-3xl p-4 shadow-2xl space-y-3"
                    >
                      <div className="grid grid-cols-2 gap-1.5">
                        {MORE_LINKS.map((sub) => (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            className="rounded-2xl p-2.5 hover:bg-[var(--accent-primary-soft)] transition-colors"
                          >
                            <div className="text-xs font-bold text-[var(--text-primary)]">
                              {sub.label}
                            </div>
                            <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                              {sub.desc}
                            </div>
                          </Link>
                        ))}
                      </div>
                      <div className="border-t border-[var(--glass-border)] pt-2.5 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => {
                            setMoreOpen(false);
                            setSettingsOpen(true);
                          }}
                          className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[var(--accent-primary)] hover:bg-[var(--accent-primary-soft)] transition-colors"
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5" />
                          Customize Experience &amp; Accessibility
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search site"
                className="hidden sm:inline-flex items-center gap-2 rounded-full border border-[var(--glass-border)] bg-[var(--surface-subtle)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                <Search className="h-3.5 w-3.5" />
                <kbd className="font-mono-data text-[10px] tracking-widest opacity-75">⌘ K</kbd>
              </button>

              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                aria-label="Open experience preferences"
                title="Customize Experience & Accessibility"
                className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--glass-border)] hover:bg-[var(--surface-subtle)] transition-colors"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
              </button>

              {user ? (
                <div className="hidden sm:flex items-center gap-1.5">
                  {(user.role === "admin" || user.role === "editor") && (
                    <Link
                      href="/admin"
                      className="inline-flex items-center gap-1 rounded-full border border-[#B7791F]/35 bg-[var(--accent-gold-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-gold)]"
                    >
                      <Shield className="h-3 w-3" />
                      Admin
                    </Link>
                  )}
                  <Link
                    href="/me"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-primary-soft)] border border-[#D95D39]/30 px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)]"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                    <span>{user.name.split(" ")[0]}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => void logout()}
                    aria-label="Sign out"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--glass-border)] text-[var(--text-secondary)] hover:text-rose-600 transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-2">
                  <Link
                    href="/login"
                    className="rounded-full px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/signup"
                    className="btn-primary-warm inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold"
                  >
                    <span>Join Free</span>
                  </Link>
                </div>
              )}

              <button
                type="button"
                onClick={() => setMobileOpen((o) => !o)}
                aria-label="Toggle navigation menu"
                aria-expanded={mobileOpen}
                className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--glass-border)]"
              >
                {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </nav>
        </div>

        {/* Mobile Menu Sheet */}
        {mobileOpen && (
          <div className="lg:hidden mx-auto max-w-7xl px-4 mt-2">
            <div className="glass-panel-strong !bg-[var(--bg-surface)]/95 rounded-3xl p-4 space-y-4 max-h-[82vh] overflow-y-auto shadow-2xl">
              <div className="grid grid-cols-2 gap-2">
                {PRIMARY_NAV.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-2xl border border-[var(--glass-border)] px-3 py-2.5 text-sm font-medium hover:bg-[var(--accent-primary-soft)]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
              <div className="border-t border-[var(--glass-border)] pt-3 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {MORE_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-xl px-2.5 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
              <div className="border-t border-[var(--glass-border)] pt-3 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setSettingsOpen(true);
                  }}
                  className="w-full flex items-center justify-center gap-2 rounded-full border border-[var(--glass-border)] py-2.5 text-xs font-semibold"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  Display &amp; Accessibility Settings
                </button>
                <div className="flex gap-2">
                  {user ? (
                    <>
                      <Link
                        href="/me"
                        className="btn-primary-warm flex-1 text-center rounded-full px-4 py-2.5 text-sm font-semibold"
                      >
                        Dashboard
                      </Link>
                      <button
                        type="button"
                        onClick={() => void logout()}
                        className="rounded-full border border-[var(--glass-border)] px-4 py-2.5 text-sm"
                      >
                        Sign Out
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        className="flex-1 text-center rounded-full border border-[var(--glass-border)] px-4 py-2.5 text-sm font-medium"
                      >
                        Sign In
                      </Link>
                      <Link
                        href="/signup"
                        className="btn-primary-warm flex-1 text-center rounded-full px-4 py-2.5 text-sm font-semibold"
                      >
                        Join Free
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Experience & Accessibility Settings Modal (Accessed from Menu) */}
      <AnimatePresence>
        {settingsOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSettingsOpen(false)}
            className="fixed inset-0 z-[95] bg-black/25 backdrop-blur-sm flex items-center justify-center px-4"
          >
            <motion.div
              initial={{ scale: 0.96, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel-strong !bg-[var(--bg-surface)]/95 w-full max-w-sm rounded-3xl p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider font-mono-data text-[var(--accent-primary)]">
                  <Accessibility className="h-4 w-4" />
                  Display &amp; Accessibility
                </div>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(false)}
                  aria-label="Close settings"
                  className="rounded-full p-1 hover:bg-[var(--surface-subtle)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="flex items-center gap-2 rounded-xl border border-[var(--glass-border)] px-3 py-2.5 text-xs font-medium hover:bg-[var(--surface-subtle)]"
                >
                  {theme === "light" ? (
                    <Sun className="h-3.5 w-3.5 text-[#D95D39]" />
                  ) : (
                    <Moon className="h-3.5 w-3.5 text-[#E0AE5C]" />
                  )}
                  <span>{theme === "light" ? "Light Theme" : "Warm Charcoal"}</span>
                </button>

                <button
                  type="button"
                  onClick={toggleMotionMode}
                  className="flex items-center gap-2 rounded-xl border border-[var(--glass-border)] px-3 py-2.5 text-xs font-medium hover:bg-[var(--surface-subtle)]"
                >
                  {motionMode === "3d" ? (
                    <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  ) : (
                    <Layers className="h-3.5 w-3.5 text-[var(--accent-sage)]" />
                  )}
                  <span>{motionMode === "3d" ? "Full Motion" : "Lite Mode"}</span>
                </button>

                <button
                  type="button"
                  onClick={toggleTextScale}
                  className="flex items-center gap-2 rounded-xl border border-[var(--glass-border)] px-3 py-2.5 text-xs font-medium hover:bg-[var(--surface-subtle)]"
                >
                  <Type className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                  <span>Text: {textScale === "large" ? "Large" : "Standard"}</span>
                </button>

                <button
                  type="button"
                  onClick={toggleHighContrast}
                  className="flex items-center gap-2 rounded-xl border border-[var(--glass-border)] px-3 py-2.5 text-xs font-medium hover:bg-[var(--surface-subtle)]"
                >
                  <Eye className="h-3.5 w-3.5 text-[var(--accent-sage)]" />
                  <span>{highContrast ? "High Contrast" : "Std Contrast"}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={toggleSound}
                className="w-full flex items-center justify-between rounded-xl border border-[var(--glass-border)] px-3.5 py-2.5 text-xs font-semibold hover:bg-[var(--surface-subtle)]"
              >
                <span className="flex items-center gap-2">
                  {soundEnabled ? (
                    <Volume2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  )}
                  <span>Studio Sound Chimes</span>
                </span>
                <span className="font-mono-data text-[10px] text-[var(--accent-primary)]">
                  {soundEnabled ? "ON" : "MUTED"}
                </span>
              </button>

              <div className="pt-2 border-t border-[var(--glass-border)]">
                <div className="text-[11px] font-mono-data uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                  Personalize For
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {PERSONAS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPersona(p.id)}
                      className={`rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        persona === p.id
                          ? "bg-[#D95D39] text-white"
                          : "border border-[var(--glass-border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={replayIntro}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-[var(--glass-border)] py-2.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition-colors"
              >
                <Play className="h-3.5 w-3.5" /> Replay Opening Sequence
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Spotlight Search Modal (Ctrl+K) */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 z-[95] bg-black/25 backdrop-blur-sm flex items-start justify-center pt-24 px-4"
          >
            <motion.div
              initial={{ y: -12, scale: 0.97 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: -10, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel-strong !bg-[var(--bg-surface)]/95 w-full max-w-lg rounded-3xl p-4 shadow-2xl space-y-3"
            >
              <div className="flex items-center gap-2.5 border-b border-[var(--glass-border)] pb-3">
                <Search className="h-4 w-4 text-[var(--accent-primary)]" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search programs, events, immersion or hubs..."
                  className="w-full bg-transparent text-sm focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="rounded-full p-1 hover:bg-[var(--surface-subtle)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="max-h-72 overflow-y-auto space-y-1">
                {searchResults.slice(0, 7).map((res) => (
                  <button
                    key={res.href + res.title}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      router.push(res.href);
                    }}
                    className="w-full text-left flex items-center justify-between rounded-2xl px-3 py-2.5 hover:bg-[var(--accent-primary-soft)] transition-colors"
                  >
                    <div>
                      <div className="text-sm font-semibold">{res.title}</div>
                      <div className="text-xs text-[var(--text-secondary)]">{res.subtitle}</div>
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono-data text-[10px] text-[var(--accent-primary)]">
                      {res.kind} <ArrowRight className="h-3 w-3" />
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
