import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSafeUser, getSessionPayload } from "@/lib/auth";
import {
  getAdminBundle,
  listUserRegistrations,
  mapDbRegistration,
} from "@/lib/repository";
import { genId, readDb, writeDb } from "@/lib/store";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { EventRegistration } from "@/lib/types";

export async function GET(req: Request) {
  const session = await getSessionPayload();
  if (!session) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const scopeAll = searchParams.get("all") === "1";

  if (scopeAll) {
    if (session.role !== "admin" && session.role !== "editor") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const bundle = await getAdminBundle();
    return NextResponse.json({ registrations: bundle.registrations });
  }

  const registrations = await listUserRegistrations(session.userId);
  return NextResponse.json({ registrations });
}

const RegisterSchema = z.object({
  eventId: z.string().min(2),
  motivation: z.string().max(500).optional(),
});

export async function POST(req: Request) {
  const session = await getSessionPayload();
  if (!session) {
    return NextResponse.json({ error: "Please sign in to register." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid registration input." }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    if (admin) {
      const safeUser = await getCurrentSafeUser();
      const { data: eventRow } = await admin
        .from("events")
        .select("*")
        .eq("id", parsed.data.eventId)
        .eq("status", "published")
        .maybeSingle();

      if (!safeUser || !eventRow) {
        return NextResponse.json({ error: "Event not available." }, { status: 404 });
      }
      if (new Date(String(eventRow.deadline_iso)).getTime() < Date.now()) {
        return NextResponse.json({ error: "Registration deadline has passed." }, { status: 400 });
      }
      if (
        typeof eventRow.capacity === "number" &&
        Number(eventRow.registered_count ?? 0) >= eventRow.capacity
      ) {
        return NextResponse.json({ error: "This event has reached capacity." }, { status: 400 });
      }

      const { data: dupRow } = await admin
        .from("event_registrations")
        .select("*")
        .eq("event_id", eventRow.id)
        .eq("user_id", safeUser.id)
        .eq("status", "registered")
        .maybeSingle();

      if (dupRow) {
        return NextResponse.json(
          {
            error: "You are already registered for this event.",
            registration: mapDbRegistration(dupRow),
          },
          { status: 409 }
        );
      }

      const passCode = `NXS-${new Date().getFullYear()}-${Math.random()
        .toString(36)
        .slice(2, 6)
        .toUpperCase()}`;

      const { data: inserted, error } = await admin
        .from("event_registrations")
        .insert({
          event_id: eventRow.id,
          event_title: eventRow.title,
          user_id: safeUser.id,
          user_name: safeUser.name,
          user_email: safeUser.email,
          organization: safeUser.organization || "Independent",
          motivation: parsed.data.motivation?.trim() || null,
          status: "registered",
          pass_code: passCode,
        })
        .select("*")
        .single();

      if (error || !inserted) {
        return NextResponse.json(
          { error: error?.message || "Could not complete registration." },
          { status: 500 }
        );
      }

      await Promise.all([
        admin
          .from("events")
          .update({ registered_count: Number(eventRow.registered_count ?? 0) + 1 })
          .eq("id", eventRow.id),
        admin
          .from("profiles")
          .update({
            streak_days: (safeUser.streakDays ?? 1) + 1,
            last_activity_date: new Date().toISOString().slice(0, 10),
          })
          .eq("id", safeUser.id),
      ]);

      return NextResponse.json(
        { registration: mapDbRegistration(inserted) },
        { status: 201 }
      );
    }

    const db = readDb();
    const user = db.users.find((u) => u.id === session.userId);
    const event = db.events.find((e) => e.id === parsed.data.eventId && e.status === "published");
    if (!user || !event) {
      return NextResponse.json({ error: "Event not available." }, { status: 404 });
    }

    if (new Date(event.deadlineIso).getTime() < Date.now()) {
      return NextResponse.json({ error: "Registration deadline has passed." }, { status: 400 });
    }

    if (event.capacity !== null && event.registeredCount >= event.capacity) {
      return NextResponse.json({ error: "This event has reached capacity." }, { status: 400 });
    }

    const duplicate = db.registrations.find(
      (r) => r.eventId === event.id && r.userId === user.id && r.status === "registered"
    );
    if (duplicate) {
      return NextResponse.json(
        { error: "You are already registered for this event.", registration: duplicate },
        { status: 409 }
      );
    }

    const registration: EventRegistration = {
      id: genId("reg"),
      eventId: event.id,
      eventTitle: event.title,
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      organization: user.organization,
      motivation: parsed.data.motivation?.trim() || undefined,
      status: "registered",
      passCode: `NXS-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      createdAt: new Date().toISOString(),
    };

    db.registrations.unshift(registration);
    event.registeredCount += 1;
    user.streakDays += 1;
    user.lastActivityDate = new Date().toISOString().slice(0, 10);
    writeDb(db);

    return NextResponse.json({ registration }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not complete registration." }, { status: 500 });
  }
}
