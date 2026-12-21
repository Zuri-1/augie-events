// EVENT POST (/events/[id])
// Why it exists: one place with everything about one event (when, where,
// teams, deadline) and the two things a student actually does next: sign up
// on IMLeagues (or RSVP) and add it to Google Calendar.
import { notFound } from "next/navigation";
import { EventDetail } from "@/components/screens/EventDetail";
import { LocalEventView } from "@/components/screens/LocalEventView";
import { getCatalog, getEvent } from "@/lib/catalog";

export async function generateStaticParams() {
  const events = (await getCatalog()).events.map((e) => ({ id: e.id }));
  // The build needs at least one page; with no events yet this one is a 404.
  return events.length ? events : [{ id: "none" }];
}

export default async function EventPage({ params }: PageProps<"/events/[id]">) {
  const { id } = await params;
  const event = await getEvent(id);
  // Not in the database: it may be a post made in this browser.
  if (!event) return id.startsWith("local-") ? <LocalEventView id={id} /> : notFound();
  return <EventDetail event={event} />;
}
