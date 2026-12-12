import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionPayload } from "@/lib/auth";
import { getAdminBundle, mapDbApplication, writeAudit } from "@/lib/repository";
import { genId, readDb, writeDb } from "@/lib/store";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { ApplicationRecord } from "@/lib/types";

export async function GET() {
  const session = await getSessionPayload();
  if (!session || (session.role !== "admin" && session.role !== "editor")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const bundle = await getAdminBundle();
  return NextResponse.json({ applications: bundle.applications });
}

const CreateAppSchema = z.object({
  kind: z.enum(["college_chapter", "startup_pitch", "volunteer_committee"]),
  applicantName: z.string().min(2).max(100),
  email: z.string().email(),
  organization: z.string().min(2).max(140),
  cityState: z.string().min(2).max(100),
  roleTitle: z.string().min(2).max(100),
  teamSize: z.string().max(60).optional(),
  summary: z.string().min(10).max(1200),
  pitchUrl: z.string().max(300).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = CreateAppSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check all required fields (valid email & summary)." },
        { status: 400 }
      );
    }

    const prefix =
      parsed.data.kind === "college_chapter"
        ? "CHP"
        : parsed.data.kind === "startup_pitch"
        ? "STP"
        : "VOL";
    const referenceId = `${prefix}-2026-${Math.floor(100 + Math.random() * 899)}`;

    const admin = createSupabaseAdminClient();
    if (admin) {
      const { data, error } = await admin
        .from("applications")
        .insert({
          reference_id: referenceId,
          kind: parsed.data.kind,
          applicant_name: parsed.data.applicantName.trim(),
          email: parsed.data.email.trim().toLowerCase(),
          organization: parsed.data.organization.trim(),
          city_state: parsed.data.cityState.trim(),
          role_title: parsed.data.roleTitle.trim(),
          team_size: parsed.data.teamSize?.trim() || null,
          summary: parsed.data.summary.trim(),
          pitch_url: parsed.data.pitchUrl?.trim() || null,
          status: "submitted",
        })
        .select("*")
        .single();

      if (error || !data) {
        return NextResponse.json(
          { error: error?.message || "Failed to submit application." },
          { status: 500 }
        );
      }
      return NextResponse.json({ application: mapDbApplication(data) }, { status: 201 });
    }

    const db = readDb();
    const record: ApplicationRecord = {
      id: genId("app"),
      referenceId,
      kind: parsed.data.kind,
      applicantName: parsed.data.applicantName.trim(),
      email: parsed.data.email.trim().toLowerCase(),
      organization: parsed.data.organization.trim(),
      cityState: parsed.data.cityState.trim(),
      roleTitle: parsed.data.roleTitle.trim(),
      teamSize: parsed.data.teamSize?.trim() || undefined,
      summary: parsed.data.summary.trim(),
      pitchUrl: parsed.data.pitchUrl?.trim() || undefined,
      status: "submitted",
      createdAt: new Date().toISOString(),
    };

    db.applications.unshift(record);
    writeDb(db);

    return NextResponse.json({ application: record }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to submit application." }, { status: 500 });
  }
}

const PatchAppSchema = z.object({
  id: z.string(),
  status: z.enum(["submitted", "reviewing", "approved", "declined"]),
});

export async function PATCH(req: Request) {
  const session = await getSessionPayload();
  if (!session || (session.role !== "admin" && session.role !== "editor")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json();
  const parsed = PatchAppSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status update." }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  if (admin) {
    const { data, error } = await admin
      .from("applications")
      .update({ status: parsed.data.status })
      .eq("id", parsed.data.id)
      .select("*")
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    if (!data) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 });
    }
    const app = mapDbApplication(data);
    await writeAudit(
      session.email,
      "APPLICATION_STATUS_UPDATED",
      `${app.referenceId} -> ${app.status}`
    );
    return NextResponse.json({ application: app });
  }

  const db = readDb();
  const item = db.applications.find((a) => a.id === parsed.data.id);
  if (!item) {
    return NextResponse.json({ error: "Application not found." }, { status: 404 });
  }
  item.status = parsed.data.status;
  db.auditLog.unshift({
    id: genId("aud"),
    actorEmail: session.email,
    action: "APPLICATION_STATUS_UPDATED",
    target: `${item.referenceId} -> ${item.status}`,
    createdAt: new Date().toISOString(),
  });
  writeDb(db);
  return NextResponse.json({ application: item });
}
