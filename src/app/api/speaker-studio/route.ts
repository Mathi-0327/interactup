import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionPayload } from "@/lib/auth";
import { listUserPracticeSessions, mapDbPracticeSession } from "@/lib/repository";
import { genId, readDb, writeDb } from "@/lib/store";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { PracticeSession } from "@/lib/types";

export async function GET() {
  const session = await getSessionPayload();
  if (!session) {
    return NextResponse.json({ sessions: [] });
  }
  const sessions = await listUserPracticeSessions(session.userId);
  return NextResponse.json({ sessions });
}

const SavePracticeSchema = z.object({
  topic: z.string().min(3).max(240),
  durationSec: z.number().min(1).max(300),
  wordCount: z.number().min(0).max(2000),
  wpm: z.number().min(0).max(400),
  fillerCount: z.number().min(0).max(200),
  pauseRatio: z.number().min(0).max(1),
  mode: z.enum(["voice", "typed"]),
  transcriptPreview: z.string().max(400),
  stageVerdict: z.string().max(120).optional(),
  depthScore: z.number().min(0).max(100).optional(),
  textureLabel: z.string().max(80).optional(),
});

export async function POST(req: Request) {
  const session = await getSessionPayload();
  if (!session) {
    return NextResponse.json(
      { saved: false, message: "Sign in to save Speaker Studio sessions to your profile." },
      { status: 200 }
    );
  }
  try {
    const body = await req.json();
    const parsed = SavePracticeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid practice metrics." }, { status: 400 });
    }
    const admin = createSupabaseAdminClient();
    if (admin) {
      const { data, error } = await admin
        .from("practice_sessions")
        .insert({
          user_id: session.userId,
          topic: parsed.data.topic,
          duration_sec: Math.round(parsed.data.durationSec),
          word_count: Math.round(parsed.data.wordCount),
          wpm: Math.round(parsed.data.wpm),
          filler_count: Math.round(parsed.data.fillerCount),
          pause_ratio: parsed.data.pauseRatio,
          mode: parsed.data.mode,
          transcript_preview: parsed.data.transcriptPreview,
          stage_verdict: parsed.data.stageVerdict ?? null,
          depth_score: parsed.data.depthScore ?? null,
          texture_label: parsed.data.textureLabel ?? null,
        })
        .select("*")
        .single();

      if (error || !data) {
        return NextResponse.json(
          { error: error?.message || "Could not save practice session." },
          { status: 500 }
        );
      }

      const today = new Date().toISOString().slice(0, 10);
      const { data: profile } = await admin
        .from("profiles")
        .select("streak_days, last_activity_date")
        .eq("id", session.userId)
        .maybeSingle();

      if (profile && profile.last_activity_date !== today) {
        await admin
          .from("profiles")
          .update({
            streak_days: Number(profile.streak_days ?? 1) + 1,
            last_activity_date: today,
          })
          .eq("id", session.userId);
      }

      return NextResponse.json(
        { saved: true, session: mapDbPracticeSession(data) },
        { status: 201 }
      );
    }

    const db = readDb();
    const record: PracticeSession = {
      id: genId("prac"),
      userId: session.userId,
      ...parsed.data,
      createdAt: new Date().toISOString(),
    };
    db.practiceSessions.unshift(record);
    const user = db.users.find((u) => u.id === session.userId);
    if (user) {
      const today = new Date().toISOString().slice(0, 10);
      if (user.lastActivityDate !== today) {
        user.streakDays += 1;
        user.lastActivityDate = today;
      }
    }
    writeDb(db);
    return NextResponse.json({ saved: true, session: record }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not save practice session." }, { status: 500 });
  }
}
