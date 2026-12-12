import React from "react";
import { HomeExperience } from "@/components/home/HomeExperience";
import { getSiteConfig, listEvents } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [publishedEvents, siteConfig] = await Promise.all([
    listEvents(false),
    getSiteConfig(),
  ]);
  return (
    <HomeExperience
      events={publishedEvents}
      stats={{ asOf: siteConfig.stats.asOf, items: siteConfig.stats.items }}
    />
  );
}
