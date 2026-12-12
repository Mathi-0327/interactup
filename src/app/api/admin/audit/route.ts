import { NextResponse } from "next/server";
import { getSessionPayload } from "@/lib/auth";
import { getAdminBundle } from "@/lib/repository";

export async function GET() {
  const session = await getSessionPayload();
  if (!session || (session.role !== "admin" && session.role !== "editor")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const bundle = await getAdminBundle();
  return NextResponse.json({ auditLog: bundle.auditLog });
}
