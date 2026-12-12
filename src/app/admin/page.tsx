import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { AdminConsoleClient } from "@/components/admin/AdminConsoleClient";
import { GlassCard } from "@/components/ui/GlassCard";
import { getSessionPayload } from "@/lib/auth";
import { getAdminBundle } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Console",
};

export default async function AdminPage() {
  const session = await getSessionPayload();
  if (!session) {
    redirect("/login?next=/admin");
  }
  if (session.role !== "admin" && session.role !== "editor") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <GlassCard strong interactive={false} className="p-8 text-center space-y-4">
          <ShieldAlert className="h-10 w-10 text-rose-600 mx-auto" />
          <h1 className="font-display text-2xl font-bold">403 — Admin Access Required</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Your current account ({session.email}) has role <strong>{session.role}</strong>. Sign
            in with an administrator account to access operations.
          </p>
          <Link href="/me" className="inline-block rounded-xl bg-[#D95D39] px-5 py-2.5 text-sm font-semibold text-white">
            Go to Member Dashboard
          </Link>
        </GlassCard>
      </div>
    );
  }

  const bundle = await getAdminBundle();
  return (
    <AdminConsoleClient
      initialEvents={bundle.events}
      initialRegistrations={bundle.registrations}
      initialApplications={bundle.applications}
      initialEnquiries={bundle.enquiries}
      initialStats={bundle.stats}
      initialAudit={bundle.auditLog}
    />
  );
}
