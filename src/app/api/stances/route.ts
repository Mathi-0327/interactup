import { NextResponse } from "next/server";
import { z } from "zod";
import { listStances } from "@/lib/repository";
import { readDb, writeDb } from "@/lib/store";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { DebateMotion } from "@/lib/types";

const DEFAULT_STANCES: DebateMotion[] = [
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

export async function GET() {
  const stances = await listStances();
  return NextResponse.json({ stances });
}

const VoteSchema = z.object({
  motionId: z.string().min(2),
  side: z.enum(["for", "against"]),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = VoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid vote." }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    if (admin) {
      const { data: row, error } = await admin
        .from("stances")
        .select("*")
        .eq("id", parsed.data.motionId)
        .maybeSingle();

      if (!error && row) {
        const col = parsed.data.side === "for" ? "for_votes" : "against_votes";
        const nextVal = Number(row[col] ?? 0) + 1;
        await admin.from("stances").update({ [col]: nextVal }).eq("id", parsed.data.motionId);
        const stances = await listStances();
        return NextResponse.json({ stances });
      }
      if (!row && !error) {
        return NextResponse.json({ error: "Motion not found." }, { status: 404 });
      }
    }

    const db = readDb();
    if (!db.stances || db.stances.length === 0) {
      db.stances = DEFAULT_STANCES;
    }
    const target = db.stances.find((m) => m.id === parsed.data.motionId);
    if (!target) {
      return NextResponse.json({ error: "Motion not found." }, { status: 404 });
    }
    if (parsed.data.side === "for") target.forVotes += 1;
    else target.againstVotes += 1;
    writeDb(db);
    return NextResponse.json({ stances: db.stances });
  } catch {
    return NextResponse.json({ error: "Could not record stance." }, { status: 500 });
  }
}
