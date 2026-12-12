import React from "react";
import { EventsClient } from "@/components/events/EventsClient";
import { listEvents } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Events & Competitions",
  description: "Explore national hackathons, debates, case challenges, and wellness circles.",
};

export default async function EventsPage() {
  const published = await listEvents(false);
  return <EventsClient events={published} />;
}
