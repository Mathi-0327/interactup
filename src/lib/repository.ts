import { createSupabaseAdminClient } from "./supabase/admin";
import { genId, readDb, writeDb } from "./store";
import type {
  AnnouncementItem,
  ApplicationRecord,
  AuditLogEntry,
  DebateMotion,
  EnquiryRecord,
  EventRegistration,
  NexusEvent,
  PracticeSession,
  StatItem,
} from "./types";

export function mapDbEvent(row: Record<string, unknown>): NexusEvent {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    category: row.category as NexusEvent["category"],
    mode: row.mode as NexusEvent["mode"],
    status: row.status as NexusEvent["status"],
    dateLabel: String(row.date_label),
    isoDate: String(row.iso_date),
    deadlineIso: String(row.deadline_iso),
    venue: String(row.venue),
    prizeOrReward: row.prize_or_reward ? String(row.prize_or_reward) : undefined,
    capacity: typeof row.capacity === "number" ? row.capacity : null,
    registeredCount: Number(row.registered_count ?? 0),
    summary: String(row.summary),
    eligibility: String(row.eligibility),
    externalUrl: row.external_url ? String(row.external_url) : undefined,
    featured: Boolean(row.featured),
    tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
  };
}

export async function listEvents(includeAll = false): Promise<NexusEvent[]> {
  const admin = createSupabaseAdminClient();
  if (admin) {
    let query = admin.from("events").select("*").order("created_at", { ascending: false });
    if (!includeAll) query = query.eq("status", "published");
    const { data, error } = await query;
    if (!error && data) return data.map(mapDbEvent);
  }
  const db = readDb();
  return includeAll ? db.events : db.events.filter((e) => e.status === "published");
}

export async function getEventBySlug(slug: string): Promise<NexusEvent | null> {
  const admin = createSupabaseAdminClient();
  if (admin) {
    const { data, error } = await admin
      .from("events")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();
    if (!error && data) return mapDbEvent(data);
  }
  const db = readDb();
  return db.events.find((e) => e.slug === slug && e.status === "published") ?? null;
}

export function mapDbRegistration(r: Record<string, unknown>): EventRegistration {
  return {
    id: String(r.id),
    eventId: String(r.event_id),
    eventTitle: String(r.event_title || "InteractUp Event"),
    userId: String(r.user_id),
    userName: String(r.user_name),
    userEmail: String(r.user_email),
    organization: String(r.organization),
    motivation: r.motivation ? String(r.motivation) : undefined,
    status: r.status as EventRegistration["status"],
    passCode: String(r.pass_code),
    createdAt: String(r.created_at),
  };
}

export function mapDbPracticeSession(s: Record<string, unknown>): PracticeSession {
  return {
    id: String(s.id),
    userId: String(s.user_id),
    topic: String(s.topic),
    durationSec: Number(s.duration_sec),
    wordCount: Number(s.word_count),
    wpm: Number(s.wpm),
    fillerCount: Number(s.filler_count),
    pauseRatio: Number(s.pause_ratio),
    mode: s.mode as "voice" | "typed",
    transcriptPreview: String(s.transcript_preview),
    stageVerdict: s.stage_verdict ? String(s.stage_verdict) : undefined,
    depthScore: typeof s.depth_score === "number" ? s.depth_score : undefined,
    textureLabel: s.texture_label ? String(s.texture_label) : undefined,
    createdAt: String(s.created_at),
  };
}

export function mapDbApplication(a: Record<string, unknown>): ApplicationRecord {
  return {
    id: String(a.id),
    referenceId: String(a.reference_id),
    kind: a.kind as ApplicationRecord["kind"],
    applicantName: String(a.applicant_name),
    email: String(a.email),
    organization: String(a.organization),
    cityState: String(a.city_state),
    roleTitle: String(a.role_title),
    teamSize: a.team_size ? String(a.team_size) : undefined,
    summary: String(a.summary),
    pitchUrl: a.pitch_url ? String(a.pitch_url) : undefined,
    status: a.status as ApplicationRecord["status"],
    createdAt: String(a.created_at),
  };
}

export function mapDbEnquiry(q: Record<string, unknown>): EnquiryRecord {
  return {
    id: String(q.id),
    referenceId: String(q.reference_id),
    kind: q.kind as EnquiryRecord["kind"],
    organization: String(q.organization),
    contactName: String(q.contact_name),
    email: String(q.email),
    phoneOrWhatsapp: q.phone_or_whatsapp ? String(q.phone_or_whatsapp) : undefined,
    topic: String(q.topic),
    budgetOrCohort: q.budget_or_cohort ? String(q.budget_or_cohort) : undefined,
    estimatedTotal: q.estimated_total ? String(q.estimated_total) : undefined,
    message: String(q.message),
    status: q.status as EnquiryRecord["status"],
    createdAt: String(q.created_at),
  };
}

export async function listUserRegistrations(userId: string): Promise<EventRegistration[]> {
  const admin = createSupabaseAdminClient();
  if (admin) {
    const { data, error } = await admin
      .from("event_registrations")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (!error && data) {
      return data.map(mapDbRegistration);
    }
  }
  return readDb().registrations.filter((r) => r.userId === userId);
}

export async function listUserPracticeSessions(userId: string): Promise<PracticeSession[]> {
  const admin = createSupabaseAdminClient();
  if (admin) {
    const { data, error } = await admin
      .from("practice_sessions")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (!error && data) {
      return data.map(mapDbPracticeSession);
    }
  }
  return readDb().practiceSessions.filter((s) => s.userId === userId);
}

export async function getSiteConfig(): Promise<{
  stats: { asOf: string; immersionRatePerDay: number; items: StatItem[] };
  announcements: AnnouncementItem[];
}> {
  const admin = createSupabaseAdminClient();
  if (admin) {
    const { data, error } = await admin.from("site_config").select("*");
    if (!error && data && data.length > 0) {
      const statsRow = data.find((d) => d.key === "stats")?.value;
      const annRow = data.find((d) => d.key === "announcements")?.value;
      if (statsRow && annRow) {
        return { stats: statsRow, announcements: annRow };
      }
    }
  }
  const db = readDb();
  return { stats: db.stats, announcements: db.announcements };
}

export async function getAdminBundle(): Promise<{
  events: NexusEvent[];
  registrations: EventRegistration[];
  applications: ApplicationRecord[];
  enquiries: EnquiryRecord[];
  stats: { asOf: string; immersionRatePerDay: number; items: StatItem[] };
  auditLog: AuditLogEntry[];
}> {
  const admin = createSupabaseAdminClient();
  if (admin) {
    const [evRes, regRes, appRes, enqRes, cfgRes, audRes] = await Promise.all([
      admin.from("events").select("*").order("created_at", { ascending: false }),
      admin.from("event_registrations").select("*").order("created_at", { ascending: false }),
      admin.from("applications").select("*").order("created_at", { ascending: false }),
      admin.from("enquiries").select("*").order("created_at", { ascending: false }),
      admin.from("site_config").select("*"),
      admin.from("audit_log").select("*").order("created_at", { ascending: false }).limit(100),
    ]);

    if (!evRes.error && evRes.data) {
      const statsVal = cfgRes.data?.find((d) => d.key === "stats")?.value ?? readDb().stats;
      return {
        events: evRes.data.map(mapDbEvent),
        registrations: (regRes.data ?? []).map(mapDbRegistration),
        applications: (appRes.data ?? []).map(mapDbApplication),
        enquiries: (enqRes.data ?? []).map(mapDbEnquiry),
        stats: statsVal,
        auditLog: (audRes.data ?? []).map((l) => ({
          id: String(l.id),
          actorEmail: String(l.actor_email),
          action: String(l.action),
          target: String(l.target),
          createdAt: String(l.created_at),
        })),
      };
    }
  }
  const db = readDb();
  return {
    events: db.events,
    registrations: db.registrations,
    applications: db.applications,
    enquiries: db.enquiries,
    stats: db.stats,
    auditLog: db.auditLog,
  };
}

export async function listStances(): Promise<DebateMotion[]> {
  const admin = createSupabaseAdminClient();
  if (admin) {
    const { data, error } = await admin.from("stances").select("*").order("id");
    if (!error && data && data.length > 0) {
      return data.map((s) => ({
        id: String(s.id),
        motion: String(s.motion),
        tag: String(s.tag),
        forVotes: Number(s.for_votes),
        againstVotes: Number(s.against_votes),
      }));
    }
  }
  const db = readDb();
  if (!db.stances || db.stances.length === 0) {
    db.stances = [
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
    ];
    writeDb(db);
  }
  return db.stances;
}

export async function writeAudit(actorEmail: string, action: string, target: string) {
  const admin = createSupabaseAdminClient();
  if (admin) {
    await admin.from("audit_log").insert({ actor_email: actorEmail, action, target });
    return;
  }
  const db = readDb();
  db.auditLog.unshift({
    id: genId("aud"),
    actorEmail,
    action,
    target,
    createdAt: new Date().toISOString(),
  });
  writeDb(db);
}
