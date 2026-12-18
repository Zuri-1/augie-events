// EVENT POST (/events/[id])
// Why it exists: one place with everything about one event (when, where,
// teams, deadline) and the two things a student actually does next: sign up
// on IMLeagues (or RSVP) and add it to Google Calendar.
import { notFound } from "next/navigation";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Body, EventActions, InfoRows, PosterArt, SectionLabel } from "@/components/ui/blocks";
import { ReactBar, ShareButton } from "@/components/ui/interactive";
import { dayLabel, weekdayShort, whenLabel } from "@/lib/dates";
import { EVENTS, ME, categoryLabel, getEvent, getOrg } from "@/lib/sample-data";

// Build a page for every sample event ahead of time.
export function generateStaticParams() {
  return EVENTS.map((e) => ({ id: e.id }));
}

export default async function EventPage({ params }: PageProps<"/events/[id]">) {
  const { id } = await params;
  const event = getEvent(id);
  if (!event) notFound();
  const org = getOrg(event.orgSlug);

  const rows = [
    { label: "When", value: whenLabel(event.start, event.end) },
    { label: "Where", value: event.location + (event.locationNote ? `, ${event.locationNote}` : "") },
    ...(event.teams ? [{ label: "Teams", value: event.teams }] : []),
    ...(event.signupBy ? [{ label: "Sign up by", value: dayLabel(event.signupBy), alert: true }] : []),
  ];

  return (
    <>
      <ScreenHeader
        title={event.title}
        backHref="/feed"
        action={<ShareButton title={event.title} />}
        sub={`Posted by ${org?.name} (${org?.type === "im" ? "IM Staff" : "Exec"})`}
      />
      <Body className="gap-3 lg:grid lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)] lg:items-start lg:gap-12">
        <div className="-mx-5 lg:sticky lg:top-10 lg:mx-0">
          <PosterArt
            event={event}
            tag={event.signupBy ? `Sign-ups close ${weekdayShort(event.signupBy)}` : undefined}
            kicker={categoryLabel(event)}
          />
        </div>
        <div className="flex flex-col gap-3 lg:gap-5">
        <p className="text-body lg:text-lg">{event.blurb}</p>
        <InfoRows rows={rows} />
        <EventActions event={event} />
        <ReactBar likes={event.likes} saved={ME.saved.includes(event.id)} />

        {event.questions && (
          <section className="mt-1.5 flex flex-col gap-3">
            <SectionLabel>Questions ({event.questions.filter((q) => !q.staff).length})</SectionLabel>
            {event.questions.map((q, i) => (
              <p
                key={i}
                className={`text-sm ${q.staff ? "pl-3.5 shadow-[inset_3px_0_0_var(--color-augie-gold)]" : ""}`}
              >
                <b className="font-semibold">{q.from}</b> {q.text}
              </p>
            ))}
          </section>
        )}
        </div>
      </Body>
    </>
  );
}
