import React from "react";
import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { CONTACT_LINKS } from "@/lib/data";

export function Footer() {
  return (
    <footer className="relative z-10 mt-28 border-t border-[var(--glass-border)] bg-[var(--glass-bg-strong)] backdrop-blur-2xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Brand Column (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            <Link href="/" className="inline-flex items-center gap-3 font-display text-lg font-bold">
              <BrandLogo className="h-10 w-10" />
              <div className="leading-tight">
                <div className="tracking-tight">INTERACTUP NEXUS</div>
                <div className="font-mono-data text-[10px] tracking-[0.22em] text-[var(--accent-primary)]">
                  PRACTICE · PARTICIPATE · PROVE
                </div>
              </div>
            </Link>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-md">
              A free global &amp; pan-India public speaking, leadership, and real-world execution
              ecosystem for students, campuses, founders, and corporate partners.
            </p>
            <div className="pt-1">
              <a
                href={CONTACT_LINKS.whatsappDirect}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-sage-soft)] border border-[#2F7D63]/30 px-4 py-2 text-xs font-semibold text-[var(--accent-sage)] hover:brightness-95 transition"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp {CONTACT_LINKS.whatsappNumber}
              </a>
            </div>
          </div>

          {/* 3 Symmetrical Link Columns (7 cols) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-8">
            <div className="space-y-4">
              <h3 className="font-mono-data text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                Students &amp; Builders
              </h3>
              <ul className="space-y-3 text-sm text-[var(--text-secondary)]">
                <li><Link href="/speaker-studio" className="hover:text-[var(--accent-primary)] transition-colors">30s Speaker Studio</Link></li>
                <li><Link href="/events" className="hover:text-[var(--accent-primary)] transition-colors">Events &amp; Competitions</Link></li>
                <li><Link href="/programs" className="hover:text-[var(--accent-primary)] transition-colors">Initiatives &amp; Programs</Link></li>
                <li><Link href="/matchmaker" className="hover:text-[var(--accent-primary)] transition-colors">Circle Matchmaker</Link></li>
                <li><Link href="/streak" className="hover:text-[var(--accent-primary)] transition-colors">Streak Arena</Link></li>
              </ul>
            </div>

            <div className="space-y-4">
              <h3 className="font-mono-data text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                Institutions &amp; Brands
              </h3>
              <ul className="space-y-3 text-sm text-[var(--text-secondary)]">
                <li><Link href="/immersion" className="hover:text-[var(--accent-primary)] transition-colors">University Immersion</Link></li>
                <li><Link href="/colleges" className="hover:text-[var(--accent-primary)] transition-colors">College Chapters</Link></li>
                <li><Link href="/programs/live-projects" className="hover:text-[var(--accent-primary)] transition-colors">Pan-India Live Projects</Link></li>
                <li><Link href="/partners" className="hover:text-[var(--accent-primary)] transition-colors">Corporate Partnerships</Link></li>
                <li><Link href="/committee" className="hover:text-[var(--accent-primary)] transition-colors">Core Committee</Link></li>
              </ul>
            </div>

            <div className="space-y-4">
              <h3 className="font-mono-data text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                Trust &amp; Channels
              </h3>
              <ul className="space-y-3 text-sm text-[var(--text-secondary)]">
                <li><Link href="/about" className="hover:text-[var(--accent-primary)] transition-colors">About &amp; Impact</Link></li>
                <li><Link href="/updates" className="hover:text-[var(--accent-primary)] transition-colors">Announcements</Link></li>
                <li><Link href="/contact" className="hover:text-[var(--accent-primary)] transition-colors">Contact &amp; FAQ</Link></li>
                <li>
                  <a
                    href={CONTACT_LINKS.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[var(--accent-primary)] transition-colors"
                  >
                    LinkedIn <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </li>
                <li>
                  <a
                    href={CONTACT_LINKS.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[var(--accent-primary)] transition-colors"
                  >
                    Instagram <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Perfectly Aligned Bottom Bar */}
        <div className="mt-14 pt-6 border-t border-[var(--glass-border)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
          <div>© {new Date().getFullYear()} InteractUp Nexus. Built for Practice, Participation &amp; Proof.</div>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-[var(--text-primary)] transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-[var(--text-primary)] transition-colors">Terms of Use</Link>
            <Link href="/admin" className="hover:text-[var(--text-primary)] transition-colors">Admin Portal</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
