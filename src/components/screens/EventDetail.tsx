// The body of an event page. Shared by sample events (built ahead of time)
// and posts made in this browser (shown by LocalEventView).

import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Body, EventActions, InfoRows, PosterArt, SectionLabel } from "@/components/ui/blocks";
import { ReactBar, ShareButton } from "@/components/ui/interactive";
import { dayLabel, weekdayShort, whenLabel } from "@/lib/dates";
import { ME, categoryLabel, getOrg, type EventPost } from "@/lib/sample-data";

export function EventDetail({ event, extra }: { event: EventPost; extra?: React.ReactNode }) {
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
        {event.blurb && <p className="text-body lg:text-lg">{event.blurb}</p>}
        <InfoRows rows={rows} />
        <EventActions event={event} />
        <ReactBar likes={event.likes} saved={ME.saved.includes(event.id)} />
        {extra}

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
