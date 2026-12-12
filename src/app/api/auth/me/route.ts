import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSafeUser, getSessionPayload, toSafeUser } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  const user = await getCurrentSafeUser();
  return NextResponse.json({ user });
}

const ProfileUpdateSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  organization: z.string().min(2).max(120).optional(),
  bio: z.string().max(400).optional(),
  portfolioPublic: z.boolean().optional(),
  persona: z.enum(["student", "college", "company", "explorer"]).optional(),
});

export async function PATCH(req: Request) {
  const session = await getSessionPayload();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const parsed = ProfileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid profile fields." }, { status: 400 });
  }

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const updates: Record<string, unknown> = {};
      if (parsed.data.name !== undefined) updates.name = parsed.data.name.trim();
      if (parsed.data.organization !== undefined) updates.organization = parsed.data.organization.trim();
      if (parsed.data.bio !== undefined) updates.bio = parsed.data.bio.trim();
      if (parsed.data.portfolioPublic !== undefined) updates.portfolio_public = parsed.data.portfolioPublic;
      if (parsed.data.persona !== undefined) updates.persona = parsed.data.persona;
      const { data, error } = await supabase
        .from("profiles")
        .update(updates)
        .eq("id", session.userId)
        .select("*")
        .single();
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      return NextResponse.json({
        user: {
          id: data.id,
          name: data.name,
          email: data.email,
          role: data.role,
          organization: data.organization,
          persona: data.persona,
          bio: data.bio,
          portfolioPublic: data.portfolio_public,
          streakDays: data.streak_days,
          createdAt: data.created_at,
        },
      });
    }
  }

  const db = readDb();
  const user = db.users.find((u) => u.id === session.userId);
  if (!user) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }
  if (parsed.data.name !== undefined) user.name = parsed.data.name.trim();
  if (parsed.data.organization !== undefined) user.organization = parsed.data.organization.trim();
  if (parsed.data.bio !== undefined) user.bio = parsed.data.bio.trim();
  if (parsed.data.portfolioPublic !== undefined) user.portfolioPublic = parsed.data.portfolioPublic;
  if (parsed.data.persona !== undefined) user.persona = parsed.data.persona;
  writeDb(db);
  return NextResponse.json({ user: toSafeUser(user) });
}
