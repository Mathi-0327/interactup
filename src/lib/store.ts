import fs from "fs";
import path from "path";
import crypto from "crypto";
import { hashPassword } from "./auth";
import type { NexusDatabase } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "nexus-db.json");

let memoryFallbackDb: NexusDatabase | null = null;

function createSeedDatabase(): NexusDatabase {
  const now = new Date().toISOString();
  return {
    users: [
      {
        id: "usr-admin-1",
        name: "Nexus Admin",
        email: "admin@interactup.in",
        passwordHash: hashPassword("NexusAdmin@2026"),
        role: "admin",
        organization: "InteractUp Core Office",
        persona: "explorer",
        bio: "Ecosystem operations and national community administrator.",
        portfolioPublic: true,
        streakDays: 14,
        lastActivityDate: "2026-12-10",
        createdAt: now,
      },
      {
        id: "usr-member-1",
        name: "Aarav Sharma",
        email: "student@interactup.in",
        passwordHash: hashPassword("Member@2026"),
        role: "member",
        organization: "Delhi Technological University",
        persona: "student",
        bio: "B.Tech student building fluency in impromptu speaking & product execution.",
        portfolioPublic: true,
        streakDays: 5,
        lastActivityDate: "2026-12-10",
        createdAt: now,
      },
    ],
    events: [
      {
        id: "evt-1",
        slug: "interactup-nexus-national-hackathon",
        title: "InteractUp Nexus National Hackathon",
        category: "Hackathon",
        mode: "Hybrid",
        status: "published",
        dateLabel: "Jan 18 – Jan 25, 2027",
        isoDate: "2027-01-18T10:00:00Z",
        deadlineIso: "2027-01-15T23:59:00Z",
        venue: "Online + New Delhi Finale",
        prizeOrReward: "₹50,000 Prize Pool + ₹50,000 Bonus + Internships",
        capacity: 500,
        registeredCount: 184,
        summary:
          "Design and build high-impact digital experiences, AI tools, or community infrastructure evaluated on craft, 3D storytelling, and real functional implementation.",
        eligibility: "Students & young builders across all academic streams",
        externalUrl: "https://unstop.com",
        featured: true,
        tags: ["Tech & AI", "3D UX", "Product", "National"],
      },
      {
        id: "evt-2",
        slug: "be-a-cofounder-social-experiences",
        title: "Be a Co-Founder: Build India's Next Social Experiences Brand",
        category: "Showcase",
        mode: "Hybrid",
        status: "published",
        dateLabel: "Jan 22, 2027",
        isoDate: "2027-01-22T14:00:00Z",
        deadlineIso: "2027-01-20T23:59:00Z",
        venue: "Unstop + Live Pitch Room",
        prizeOrReward: "Up to ₹1,00,000 Investment Opportunity",
        capacity: 250,
        registeredCount: 92,
        summary:
          "Pitch product vision, community growth models, and consumer experience concepts to join InteractUp's next social venture track.",
        eligibility: "Founders, builders & ambitious undergraduates",
        externalUrl: "https://unstop.com",
        featured: true,
        tags: ["Startup", "Co-Founder", "Pitching"],
      },
      {
        id: "evt-3",
        slug: "the-great-debate-delimitation",
        title: "The Great Debate: Delimitation & Future of Political Representation",
        category: "Debate & Speaking",
        mode: "Online",
        status: "published",
        dateLabel: "Dec 28, 2026",
        isoDate: "2026-12-28T17:00:00Z",
        deadlineIso: "2026-12-27T23:59:00Z",
        venue: "InteractUp Live Arena",
        prizeOrReward: "Gold Streak Points + Verified Excellence Certificate",
        capacity: 120,
        registeredCount: 74,
        summary:
          "Structured national parliamentary & turncoat debate analyzing constitutional balance, federal equity, and civic representation.",
        eligibility: "Open to all students & working professionals",
        externalUrl: "https://unstop.com",
        featured: true,
        tags: ["Debate", "Policy", "Public Speaking"],
      },
      {
        id: "evt-4",
        slug: "valuation-vanguard-2026",
        title: "Valuation Vanguard 2026 — Financial Modelling & Valuation",
        category: "Case & Finance",
        mode: "Online",
        status: "published",
        dateLabel: "Jan 10, 2027",
        isoDate: "2027-01-10T16:00:00Z",
        deadlineIso: "2027-01-08T23:59:00Z",
        venue: "Unstop + Jury Defense",
        prizeOrReward: "Mind Nutrients Fellowship Invite + Certificate",
        capacity: 200,
        registeredCount: 118,
        summary:
          "Build real DCF/comparable models for high-growth Indian consumer brands and defend your thesis before finance mentors.",
        eligibility: "Commerce, Management, Engineering & Finance enthusiasts",
        externalUrl: "https://unstop.com",
        featured: false,
        tags: ["Finance", "Valuation", "Case Study"],
      },
      {
        id: "evt-5",
        slug: "impromptu-debates-stage-presence",
        title: "Impromptu Debates & Stage Presence (Weekend Clash)",
        category: "Debate & Speaking",
        mode: "Online",
        status: "published",
        dateLabel: "Every Sat · 7:00 PM IST",
        isoDate: "2026-12-19T13:30:00Z",
        deadlineIso: "2026-12-19T13:00:00Z",
        venue: "InteractUp Speaking Room",
        prizeOrReward: "Streak Ladder Progression + Peer Feedback",
        capacity: 40,
        registeredCount: 23,
        summary:
          "Fast-paced 60-second JAM rounds, surprise turncoat switches, and supportive peer breakdown focused on stage poise.",
        eligibility: "100% Free · Beginners & experienced speakers welcome",
        featured: true,
        tags: ["Fluency", "JAM 2.0", "Free"],
      },
      {
        id: "evt-6",
        slug: "connect-circle-wellness-mixer",
        title: "Connect Circle Wellness & Builders Mixer",
        category: "Wellness & Circle",
        mode: "Hybrid",
        status: "published",
        dateLabel: "Dec 21, 2026",
        isoDate: "2026-12-21T12:30:00Z",
        deadlineIso: "2026-12-20T23:59:00Z",
        venue: "Bangalore Chapter + Virtual Circle",
        prizeOrReward: "Peer Mentorship & City Chapter Access",
        capacity: 60,
        registeredCount: 38,
        summary:
          "Zero-pressure conversations on navigating burnout, building genuine friendships across disciplines, and finding accountability partners.",
        eligibility: "Students, founders & young professionals",
        featured: false,
        tags: ["Wellness", "Networking", "Bangalore"],
      },
      {
        id: "evt-7",
        slug: "soft-skills-casing-challenge",
        title: "Collaborative Soft Skills Casing Challenge",
        category: "Workshop",
        mode: "Online",
        status: "published",
        dateLabel: "Jan 04, 2027",
        isoDate: "2027-01-04T15:00:00Z",
        deadlineIso: "2027-01-03T23:59:00Z",
        venue: "InteractUp Workshop Arena",
        prizeOrReward: "Certificate + Live Project Shortlist",
        capacity: 100,
        registeredCount: 41,
        summary:
          "Cross-functional teams solve workplace communication bottlenecks, client escalations, and leadership handoffs in real time.",
        eligibility: "Open to all members",
        featured: false,
        tags: ["Soft Skills", "Casework", "Teamwork"],
      },
    ],
    registrations: [
      {
        id: "reg-seed-1",
        eventId: "evt-1",
        eventTitle: "InteractUp Nexus National Hackathon",
        userId: "usr-member-1",
        userName: "Aarav Sharma",
        userEmail: "student@interactup.in",
        organization: "Delhi Technological University",
        motivation: "Building a 3D glassmorphic speaker & community portal.",
        status: "registered",
        passCode: "NXS-2027-A184",
        createdAt: now,
      },
    ],
    applications: [
      {
        id: "app-seed-1",
        referenceId: "CHP-2026-104",
        kind: "college_chapter",
        applicantName: "Prof. Meenakshi Rao",
        email: "dean.studentaffairs@example.edu.in",
        organization: "Symbiosis Institute of Management",
        cityState: "Pune, Maharashtra",
        roleTitle: "Faculty Coordinator",
        teamSize: "35 core volunteers",
        summary: "Looking to establish an official InteractUp speaking & live projects chapter for 400+ UG/PG students.",
        status: "reviewing",
        createdAt: now,
      },
    ],
    enquiries: [
      {
        id: "enq-seed-1",
        referenceId: "IMM-2026-209",
        kind: "university_immersion",
        organization: "Christ University School of Business",
        contactName: "Dr. Rohan Kulkarni",
        email: "rohan.k@example.edu.in",
        phoneOrWhatsapp: "+91 98200 11223",
        topic: "New Delhi University Immersion (4 Days · 45 Students)",
        budgetOrCohort: "45 students × 4 days",
        estimatedTotal: "₹5,40,000 (Indicative)",
        message: "Interested in the February 2027 cohort with Delhi Market Challenge & Corporate Visit.",
        status: "proposal_sent",
        createdAt: now,
      },
    ],
    practiceSessions: [
      {
        id: "prac-seed-1",
        userId: "usr-member-1",
        topic: "Why tier-2 and tier-3 campuses hold India's sharpest untapped builders.",
        durationSec: 30,
        wordCount: 68,
        wpm: 136,
        fillerCount: 2,
        pauseRatio: 0.14,
        mode: "voice",
        transcriptPreview:
          "Great founders rarely start with unlimited resources; they start with hunger and real local constraints...",
        createdAt: now,
      },
    ],
    stats: {
      asOf: "December 2026 (Reported Ecosystem Baseline)",
      immersionRatePerDay: 3000,
      items: [
        { id: "st-members", label: "Community Members", value: "6,000+", note: "Pan-India & global student builders" },
        { id: "st-campuses", label: "Campuses & Cities", value: "45+", note: "Active chapters & live project reach" },
        { id: "st-initiatives", label: "Specialized Ecosystems", value: "13", note: "Speaking, careers, startups & social" },
        { id: "st-showcases", label: "Live Showcases Hosted", value: "120+", note: "Debates, mock press & case leagues" },
      ],
    },
    announcements: [
      {
        id: "ann-1",
        title: "InteractUp Nexus National Hackathon — Submissions Open",
        dateLabel: "Dec 2026",
        category: "Flagship Competition",
        summary:
          "Reimagine the youth speaking & execution ecosystem with 3D storytelling, glassmorphic UX, and working full-stack workflows.",
        ctaLabel: "Register Now",
        ctaHref: "/events/interactup-nexus-national-hackathon",
      },
      {
        id: "ann-2",
        title: "Mrs. Shweta Shukla's Fluency Chapters: Mon/Wed Slots Open",
        dateLabel: "Community Cohort",
        category: "Public Speaking",
        summary:
          "Intimate 4-person guided fluency cohorts focused on eliminating hesitation, structuring impromptu answers, and voice poise.",
        ctaLabel: "Explore Events",
        ctaHref: "/events",
      },
      {
        id: "ann-3",
        title: "University Immersion New Delhi — Winter/Spring 2027 Cohorts",
        dateLabel: "Institutional Track",
        category: "University Immersion",
        summary:
          "2 to 7-day experiential Delhi immersion programs open for university delegations (20+ students). Estimate budget live online.",
        ctaLabel: "Estimate Cohort",
        ctaHref: "/immersion#estimator",
      },
    ],
    stances: [
      {
        id: "mot-1",
        motion: "Live industry projects should carry as much weight as college attendance.",
        tag: "Education & Execution",
        forVotes: 148,
        againstVotes: 42,
      },
      {
        id: "mot-2",
        motion: "Delimitation based strictly on population weakens federal balance.",
        tag: "The Great Debate",
        forVotes: 94,
        againstVotes: 81,
      },
      {
        id: "mot-3",
        motion: "AI fluency makes clear human storytelling more valuable, not obsolete.",
        tag: "Tech & Speaking",
        forVotes: 176,
        againstVotes: 29,
      },
    ],
    auditLog: [
      {
        id: "aud-1",
        actorEmail: "admin@interactup.in",
        action: "SEED_INITIALIZED",
        target: "InteractUp Nexus Platform Baseline",
        createdAt: now,
      },
    ],
  };
}

export function readDb(): NexusDatabase {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, "utf8");
      const parsed = JSON.parse(raw) as NexusDatabase;
      memoryFallbackDb = parsed;
      return parsed;
    }
  } catch {
    if (memoryFallbackDb) return memoryFallbackDb;
  }
  if (memoryFallbackDb) return memoryFallbackDb;
  const seeded = createSeedDatabase();
  writeDb(seeded);
  return seeded;
}

export function writeDb(db: NexusDatabase): void {
  memoryFallbackDb = db;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmp = `${DB_PATH}.${crypto.randomBytes(4).toString("hex")}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
    fs.renameSync(tmp, DB_PATH);
  } catch {
    // On read-only hosts, memoryFallbackDb keeps state for the running process
  }
}

export function genId(prefix: string): string {
  return `${prefix}-${crypto.randomBytes(4).toString("hex")}`;
}
