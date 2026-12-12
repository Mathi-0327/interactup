import React from "react";
import { redirect } from "next/navigation";
import { MemberDashboardClient } from "@/components/dashboard/MemberDashboardClient";
import { getCurrentSafeUser } from "@/lib/auth";
import { listUserPracticeSessions, listUserRegistrations } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Member Dashboard",
};

export default async function MemberPage() {
  const user = await getCurrentSafeUser();
  if (!user) {
    redirect("/login?next=/me");
  }
  const [registrations, sessions] = await Promise.all([
    listUserRegistrations(user.id),
    listUserPracticeSessions(user.id),
  ]);

  return (
    <MemberDashboardClient
      initialUser={user}
      registrations={registrations}
      sessions={sessions}
    />
  );
}
