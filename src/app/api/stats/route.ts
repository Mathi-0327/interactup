import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionPayload } from "@/lib/auth";
import { getSiteConfig, writeAudit } from "@/lib/repository";
import { genId, readDb, writeDb } from "@/lib/store";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const config = await getSiteConfig();
  return NextResponse.json(config);
}

const UpdateStatsSchema = z.object({
  asOf: z.string().min(2).max(80).optional(),
  immersionRatePerDay: z.number().int().min(500).max(50000).optional(),
  items: z
    .array(
      z.object({
        id: z.string(),
        label: z.string().min(2).max(60),
        value: z.string().min(1).max(20),
        note: z.string().min(2).max(120),
      })
    )
    .optional(),
});

export async function PATCH(req: Request) {
  const session = await getSessionPayload();
  if (!session || (session.role !== "admin" && session.role !== "editor")) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const body = await req.json();
  const parsed = UpdateStatsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid stats update." }, { status: 400 });
  }
  const admin = createSupabaseAdminClient();
  if (admin) {
    const current = await getSiteConfig();
    const nextStats = {
      asOf: parsed.data.asOf ?? current.stats.asOf,
      immersionRatePerDay:
        parsed.data.immersionRatePerDay ?? current.stats.immersionRatePerDay,
      items: parsed.data.items ?? current.stats.items,
    };
    const { error } = await admin.from("site_config").upsert({
      key: "stats",
      value: nextStats,
      updated_at: new Date().toISOString(),
    });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    await writeAudit(
      session.email,
      "STATS_UPDATED",
      `asOf=${nextStats.asOf}, rate=₹${nextStats.immersionRatePerDay}`
    );
    return NextResponse.json({ stats: nextStats });
  }

  const db = readDb();
  if (parsed.data.asOf) db.stats.asOf = parsed.data.asOf;
  if (parsed.data.immersionRatePerDay) {
    db.stats.immersionRatePerDay = parsed.data.immersionRatePerDay;
  }
  if (parsed.data.items) db.stats.items = parsed.data.items;

  db.auditLog.unshift({
    id: genId("aud"),
    actorEmail: session.email,
    action: "STATS_UPDATED",
    target: `asOf=${db.stats.asOf}, rate=₹${db.stats.immersionRatePerDay}`,
    createdAt: new Date().toISOString(),
  });
  writeDb(db);
  return NextResponse.json({ stats: db.stats });
}
