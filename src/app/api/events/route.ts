import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionPayload } from "@/lib/auth";
import { listEvents, mapDbEvent, writeAudit } from "@/lib/repository";
import { genId, readDb, writeDb } from "@/lib/store";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { NexusEvent } from "@/lib/types";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const includeAll = searchParams.get("all") === "1";

  if (includeAll) {
    const session = await getSessionPayload();
    if (!session || (session.role !== "admin" && session.role !== "editor")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const events = await listEvents(true);
    return NextResponse.json({ events });
  }

  const events = await listEvents(false);
  return NextResponse.json({ events });
}

const CreateEventSchema = z.object({
  title: z.string().min(4).max(140),
  category: z.enum([
    "Hackathon",
    "Debate & Speaking",
    "Case & Finance",
    "Wellness & Circle",
    "Workshop",
    "Showcase",
  ]),
  mode: z.enum(["Online", "In-Person", "Hybrid"]),
  status: z.enum(["published", "draft", "archived"]).default("published"),
  dateLabel: z.string().min(3).max(60),
  isoDate: z.string().min(8),
  deadlineIso: z.string().min(8),
  venue: z.string().min(2).max(120),
  prizeOrReward: z.string().max(140).optional(),
  capacity: z.number().int().positive().nullable().default(150),
  summary: z.string().min(10).max(800),
  eligibility: z.string().min(3).max(200),
  externalUrl: z.string().url().optional().or(z.literal("")),
  featured: z.boolean().default(false),
  tags: z.array(z.string()).default([]),
});

export async function POST(req: Request) {
  const session = await getSessionPayload();
  if (!session || (session.role !== "admin" && session.role !== "editor")) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = CreateEventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid event fields." }, { status: 400 });
    }

    const baseSlug = parsed.data.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60);

    const admin = createSupabaseAdminClient();
    if (admin) {
      const { data: existing } = await admin
        .from("events")
        .select("slug")
        .eq("slug", baseSlug)
        .maybeSingle();
      const slug = existing ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug;

      const { data, error } = await admin
        .from("events")
        .insert({
          slug,
          title: parsed.data.title.trim(),
          category: parsed.data.category,
          mode: parsed.data.mode,
          status: parsed.data.status,
          date_label: parsed.data.dateLabel.trim(),
          iso_date: parsed.data.isoDate,
          deadline_iso: parsed.data.deadlineIso,
          venue: parsed.data.venue.trim(),
          prize_or_reward: parsed.data.prizeOrReward?.trim() || null,
          capacity: parsed.data.capacity,
          registered_count: 0,
          summary: parsed.data.summary.trim(),
          eligibility: parsed.data.eligibility.trim(),
          external_url: parsed.data.externalUrl || null,
          featured: parsed.data.featured,
          tags: parsed.data.tags,
        })
        .select("*")
        .single();

      if (error || !data) {
        return NextResponse.json(
          { error: error?.message || "Failed to create event." },
          { status: 500 }
        );
      }

      const newEvent = mapDbEvent(data);
      await writeAudit(session.email, "EVENT_CREATED", newEvent.title);
      return NextResponse.json({ event: newEvent }, { status: 201 });
    }

    const db = readDb();
    const slug = db.events.some((e) => e.slug === baseSlug)
      ? `${baseSlug}-${Date.now().toString(36).slice(-4)}`
      : baseSlug;

    const newEvent: NexusEvent = {
      id: genId("evt"),
      slug,
      title: parsed.data.title.trim(),
      category: parsed.data.category,
      mode: parsed.data.mode,
      status: parsed.data.status,
      dateLabel: parsed.data.dateLabel.trim(),
      isoDate: parsed.data.isoDate,
      deadlineIso: parsed.data.deadlineIso,
      venue: parsed.data.venue.trim(),
      prizeOrReward: parsed.data.prizeOrReward?.trim() || undefined,
      capacity: parsed.data.capacity,
      registeredCount: 0,
      summary: parsed.data.summary.trim(),
      eligibility: parsed.data.eligibility.trim(),
      externalUrl: parsed.data.externalUrl || undefined,
      featured: parsed.data.featured,
      tags: parsed.data.tags,
    };

    db.events.unshift(newEvent);
    db.auditLog.unshift({
      id: genId("aud"),
      actorEmail: session.email,
      action: "EVENT_CREATED",
      target: newEvent.title,
      createdAt: new Date().toISOString(),
    });
    writeDb(db);

    return NextResponse.json({ event: newEvent }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create event." }, { status: 500 });
  }
}
