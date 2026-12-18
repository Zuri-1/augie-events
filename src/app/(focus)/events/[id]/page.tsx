// EVENT POST (/events/[id])
// Why it exists: one place with everything about one event (when, where,
// teams, deadline) and the two things a student actually does next: sign up
// on IMLeagues (or RSVP) and add it to Google Calendar.
import { notFound } from "next/navigation";
import { EventDetail } from "@/components/screens/EventDetail";
import { LocalEventView } from "@/components/screens/LocalEventView";
import { EVENTS, getEvent } from "@/lib/sample-data";

// Build a page for every sample event ahead of time.
export function generateStaticParams() {
  return EVENTS.map((e) => ({ id: e.id }));
}

export default async function EventPage({ params }: PageProps<"/events/[id]">) {
  const { id } = await params;
  const event = getEvent(id);
  // Not a sample event: it may be a post made in this browser.
  if (!event) return id.startsWith("local-") ? <LocalEventView id={id} /> : notFound();
  return <EventDetail event={event} />;
}
