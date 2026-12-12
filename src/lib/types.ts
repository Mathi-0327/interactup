export type UserRole = "member" | "admin" | "editor";
export type VisitorPersona = "student" | "college" | "company" | "explorer";

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  organization: string;
  persona: VisitorPersona;
  bio?: string;
  portfolioPublic: boolean;
  streakDays: number;
  lastActivityDate?: string;
  createdAt: string;
}

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organization: string;
  persona: VisitorPersona;
  bio?: string;
  portfolioPublic: boolean;
  streakDays: number;
  lastActivityDate?: string;
  createdAt: string;
}

export type EventCategory =
  | "Hackathon"
  | "Debate & Speaking"
  | "Case & Finance"
  | "Wellness & Circle"
  | "Workshop"
  | "Showcase";

export type EventMode = "Online" | "In-Person" | "Hybrid";
export type EventStatus = "published" | "draft" | "archived";

export interface NexusEvent {
  id: string;
  slug: string;
  title: string;
  category: EventCategory;
  mode: EventMode;
  status: EventStatus;
  dateLabel: string;
  isoDate: string;
  deadlineIso: string;
  venue: string;
  prizeOrReward?: string;
  capacity: number | null;
  registeredCount: number;
  summary: string;
  eligibility: string;
  externalUrl?: string;
  featured: boolean;
  tags: string[];
}

export interface EventRegistration {
  id: string;
  eventId: string;
  eventTitle: string;
  userId: string;
  userName: string;
  userEmail: string;
  organization: string;
  motivation?: string;
  status: "registered" | "cancelled";
  passCode: string;
  createdAt: string;
}

export type ApplicationKind = "college_chapter" | "startup_pitch" | "volunteer_committee";
export type ReviewStatus = "submitted" | "reviewing" | "approved" | "declined";

export interface ApplicationRecord {
  id: string;
  referenceId: string;
  kind: ApplicationKind;
  applicantName: string;
  email: string;
  organization: string;
  cityState: string;
  roleTitle: string;
  teamSize?: string;
  summary: string;
  pitchUrl?: string;
  status: ReviewStatus;
  createdAt: string;
}

export type EnquiryKind = "corporate_partnership" | "university_immersion" | "contact_support";
export type EnquiryStatus = "new" | "contacted" | "proposal_sent" | "closed";

export interface EnquiryRecord {
  id: string;
  referenceId: string;
  kind: EnquiryKind;
  organization: string;
  contactName: string;
  email: string;
  phoneOrWhatsapp?: string;
  topic: string;
  budgetOrCohort?: string;
  estimatedTotal?: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
}

export interface PracticeSession {
  id: string;
  userId: string;
  topic: string;
  durationSec: number;
  wordCount: number;
  wpm: number;
  fillerCount: number;
  pauseRatio: number;
  mode: "voice" | "typed";
  transcriptPreview: string;
  stageVerdict?: string;
  depthScore?: number;
  textureLabel?: string;
  createdAt: string;
}

export interface StatItem {
  id: string;
  label: string;
  value: string;
  note: string;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  dateLabel: string;
  category: string;
  summary: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface AuditLogEntry {
  id: string;
  actorEmail: string;
  action: string;
  target: string;
  createdAt: string;
}

export interface DebateMotion {
  id: string;
  motion: string;
  tag: string;
  forVotes: number;
  againstVotes: number;
}

export interface NexusDatabase {
  users: User[];
  events: NexusEvent[];
  registrations: EventRegistration[];
  applications: ApplicationRecord[];
  enquiries: EnquiryRecord[];
  practiceSessions: PracticeSession[];
  stats: {
    asOf: string;
    immersionRatePerDay: number;
    items: StatItem[];
  };
  announcements: AnnouncementItem[];
  stances?: DebateMotion[];
  auditLog: AuditLogEntry[];
}
