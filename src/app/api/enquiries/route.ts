import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionPayload } from "@/lib/auth";
import { getAdminBundle, mapDbEnquiry, writeAudit } from "@/lib/repository";
import { genId, readDb, writeDb } from "@/lib/store";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { EnquiryRecord } from "@/lib/types";

export async function GET() {
  const session = await getSessionPayload();
  if (!session || (session.role !== "admin" && session.role !== "editor")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const bundle = await getAdminBundle();
  return NextResponse.json({ enquiries: bundle.enquiries });
}

const CreateEnquirySchema = z.object({
  kind: z.enum(["corporate_partnership", "university_immersion", "contact_support"]),
  organization: z.string().min(2).max(140),
  contactName: z.string().min(2).max(100),
  email: z.string().email(),
  phoneOrWhatsapp: z.string().max(40).optional(),
  topic: z.string().min(2).max(160),
  budgetOrCohort: z.string().max(120).optional(),
  estimatedTotal: z.string().max(120).optional(),
  message: z.string().min(5).max(1500),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = CreateEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please complete all required fields with a valid email." },
        { status: 400 }
      );
    }

    const prefix =
      parsed.data.kind === "university_immersion"
        ? "IMM"
        : parsed.data.kind === "corporate_partnership"
        ? "PRT"
        : "SUP";
    const referenceId = `${prefix}-2026-${Math.floor(100 + Math.random() * 899)}`;

    const admin = createSupabaseAdminClient();
    if (admin) {
      const { data, error } = await admin
        .from("enquiries")
        .insert({
          reference_id: referenceId,
          kind: parsed.data.kind,
          organization: parsed.data.organization.trim(),
          contact_name: parsed.data.contactName.trim(),
          email: parsed.data.email.trim().toLowerCase(),
          phone_or_whatsapp: parsed.data.phoneOrWhatsapp?.trim() || null,
          topic: parsed.data.topic.trim(),
          budget_or_cohort: parsed.data.budgetOrCohort?.trim() || null,
          estimated_total: parsed.data.estimatedTotal?.trim() || null,
          message: parsed.data.message.trim(),
          status: "new",
        })
        .select("*")
        .single();

      if (error || !data) {
        return NextResponse.json(
          { error: error?.message || "Failed to save enquiry." },
          { status: 500 }
        );
      }
      return NextResponse.json({ enquiry: mapDbEnquiry(data) }, { status: 201 });
    }

    const db = readDb();
    const record: EnquiryRecord = {
      id: genId("enq"),
      referenceId,
      kind: parsed.data.kind,
      organization: parsed.data.organization.trim(),
      contactName: parsed.data.contactName.trim(),
      email: parsed.data.email.trim().toLowerCase(),
      phoneOrWhatsapp: parsed.data.phoneOrWhatsapp?.trim() || undefined,
      topic: parsed.data.topic.trim(),
      budgetOrCohort: parsed.data.budgetOrCohort?.trim() || undefined,
      estimatedTotal: parsed.data.estimatedTotal?.trim() || undefined,
      message: parsed.data.message.trim(),
      status: "new",
      createdAt: new Date().toISOString(),
    };

    db.enquiries.unshift(record);
    writeDb(db);

    return NextResponse.json({ enquiry: record }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save enquiry." }, { status: 500 });
  }
}

const PatchEnquirySchema = z.object({
  id: z.string(),
  status: z.enum(["new", "contacted", "proposal_sent", "closed"]),
});

export async function PATCH(req: Request) {
  const session = await getSessionPayload();
  if (!session || (session.role !== "admin" && session.role !== "editor")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json();
  const parsed = PatchEnquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  if (admin) {
    const { data, error } = await admin
      .from("enquiries")
      .update({ status: parsed.data.status })
      .eq("id", parsed.data.id)
      .select("*")
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    if (!data) {
      return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
    }
    const enquiry = mapDbEnquiry(data);
    await writeAudit(
      session.email,
      "ENQUIRY_STATUS_UPDATED",
      `${enquiry.referenceId} -> ${enquiry.status}`
    );
    return NextResponse.json({ enquiry });
  }

  const db = readDb();
  const item = db.enquiries.find((e) => e.id === parsed.data.id);
  if (!item) {
    return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
  }
  item.status = parsed.data.status;
  db.auditLog.unshift({
    id: genId("aud"),
    actorEmail: session.email,
    action: "ENQUIRY_STATUS_UPDATED",
    target: `${item.referenceId} -> ${item.status}`,
    createdAt: new Date().toISOString(),
  });
  writeDb(db);
  return NextResponse.json({ enquiry: item });
}
