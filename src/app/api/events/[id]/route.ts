import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionPayload } from "@/lib/auth";
import { mapDbEvent, writeAudit } from "@/lib/repository";
import { genId, readDb, writeDb } from "@/lib/store";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const PatchEventSchema = z.object({
  status: z.enum(["published", "draft", "archived"]).optional(),
  featured: z.boolean().optional(),
  title: z.string().min(4).max(140).optional(),
  dateLabel: z.string().min(3).max(60).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionPayload();
  if (!session || (session.role !== "admin" && session.role !== "editor")) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const { id } = await context.params;
  const body = await req.json();
  const parsed = PatchEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  if (admin) {
    const updates: Record<string, unknown> = {};
    if (parsed.data.status !== undefined) updates.status = parsed.data.status;
    if (parsed.data.featured !== undefined) updates.featured = parsed.data.featured;
    if (parsed.data.title !== undefined) updates.title = parsed.data.title.trim();
    if (parsed.data.dateLabel !== undefined) updates.date_label = parsed.data.dateLabel.trim();

    const { data, error } = await admin
      .from("events")
      .update(updates)
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    if (!data) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }
    const event = mapDbEvent(data);
    await writeAudit(session.email, "EVENT_UPDATED", `${event.title} (${event.status})`);
    return NextResponse.json({ event });
  }

  const db = readDb();
  const evt = db.events.find((e) => e.id === id);
  if (!evt) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }

  if (parsed.data.status !== undefined) evt.status = parsed.data.status;
  if (parsed.data.featured !== undefined) evt.featured = parsed.data.featured;
  if (parsed.data.title !== undefined) evt.title = parsed.data.title.trim();
  if (parsed.data.dateLabel !== undefined) evt.dateLabel = parsed.data.dateLabel.trim();

  db.auditLog.unshift({
    id: genId("aud"),
    actorEmail: session.email,
    action: "EVENT_UPDATED",
    target: `${evt.title} (${evt.status})`,
    createdAt: new Date().toISOString(),
  });
  writeDb(db);

  return NextResponse.json({ event: evt });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionPayload();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const { id } = await context.params;

  const admin = createSupabaseAdminClient();
  if (admin) {
    const { data, error } = await admin
      .from("events")
      .delete()
      .eq("id", id)
      .select("title")
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    if (!data) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }
    await writeAudit(session.email, "EVENT_DELETED", String(data.title));
    return NextResponse.json({ ok: true });
  }

  const db = readDb();
  const idx = db.events.findIndex((e) => e.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }
  const [removed] = db.events.splice(idx, 1);
  db.auditLog.unshift({
    id: genId("aud"),
    actorEmail: session.email,
    action: "EVENT_DELETED",
    target: removed.title,
    createdAt: new Date().toISOString(),
  });
  writeDb(db);
  return NextResponse.json({ ok: true });
}
