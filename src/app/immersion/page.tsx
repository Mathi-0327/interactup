import React from "react";
import { ImmersionClient } from "@/components/immersion/ImmersionClient";
import { getSiteConfig } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "University Immersion Program — New Delhi",
  description:
    "Customizable 2 to 7-day experiential University Immersion in New Delhi with live market challenges and Cohort Budget Estimator.",
};

export default async function ImmersionPage() {
  const { stats } = await getSiteConfig();
  return <ImmersionClient ratePerDay={stats.immersionRatePerDay} />;
}
