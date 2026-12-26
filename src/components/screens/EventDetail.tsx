// The body of an event page. Shared by events from the database and posts
// made in this browser (shown by LocalEventView).

import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Body, EventActions, InfoRows, PosterArt, SectionLabel } from "@/components/ui/blocks";
import { ReactBar, ShareButton } from "@/components/ui/interactive";
import { ManagePost } from "@/components/ui/ManagePost";
import { dayLabel, weekdayShort, whenLabel } from "@/lib/dates";
import { categoryLabel, type EventPost } from "@/lib/data";

export function EventDetail({ event, extra }: { event: EventPost; extra?: React.ReactNode }) {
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
        sub={`Posted by ${event.orgName} (${event.orgType === "im" ? "IM Staff" : "Exec"})`}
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
        {event.blurb && <p className="text-body lg:text-lg">{event.blurb}</p>}
        <InfoRows rows={rows} />
        <EventActions event={event} />
        <ReactBar eventId={event.id} likes={event.likes} />
        <ManagePost event={event} />
        {extra}

        {event.questions && (
          <section className="mt-1.5 flex flex-col gap-3">
            <SectionLabel>Questions ({event.questions.filter((q) => !q.staff).length})</SectionLabel>
            {event.questions.map((q, i) => (
              <p
                key={i}
                className={`text-sm ${q.staff ? "border-l-[3px] border-augie-gold pl-3" : ""}`}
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
