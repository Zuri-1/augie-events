// IM (/ims/[slug])
// Why it exists: the summary of one intramural (status, deadline, season,
// last season's standings) with a big link out to IMLeagues, which stays the
// real place for teams and sign-ups. We point to it instead of copying it.
import { notFound } from "next/navigation";
import { ArrowSquareOut } from "@phosphor-icons/react/ssr";
import { BackLink } from "@/components/ui/ScreenHeader";
import { WIDE, Body, EventRow, InfoRows, SectionLabel, StatusDot } from "@/components/ui/blocks";
import { dayLabel } from "@/lib/dates";
import { IMLEAGUES_URL, IMS, eventsByDate, getIm } from "@/lib/sample-data";

export function generateStaticParams() {
  return IMS.map((i) => ({ slug: i.slug }));
}

export default async function ImPage({ params }: PageProps<"/ims/[slug]">) {
  const { slug } = await params;
  const im = getIm(slug);
  if (!im) notFound();
  const events = eventsByDate().filter((e) => e.imSlug === im.slug);
  const canJoin = im.status === "open";

  return (
    <>
      <header className="shrink-0 bg-ink px-5 pt-[18px] pb-5 text-paper lg:px-10 lg:pt-10 lg:pb-10">
        <div className={`${WIDE} flex flex-col gap-2.5 lg:gap-3`}>
        <BackLink href="/explore" />
        <div className="flex items-center gap-3">
          <StatusDot status={im.status} onInk />
          {im.signupBy && (
            <span className="text-meta font-semibold text-augie-gold">Sign-ups close {dayLabel(im.signupBy)}</span>
          )}
        </div>
        <h1 className="font-display text-[38px] leading-10 lg:text-[64px] lg:leading-[64px] font-bold uppercase">{im.name}</h1>
        <a
          href={IMLEAGUES_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`mt-1.5 flex items-center justify-center gap-1.5 py-3 lg:max-w-md lg:py-4 text-[15px] font-semibold ${
            canJoin ? "bg-augie-gold text-ink" : "border-2 border-paper text-paper"
          }`}
        >
          {canJoin ? "Create a team on IMLeagues" : "See it on IMLeagues"}
          <ArrowSquareOut size={16} aria-hidden />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        {canJoin && (
          <a href={IMLEAGUES_URL} target="_blank" rel="noopener noreferrer" className="py-1 text-sm font-semibold text-paper underline">
            Join as a free agent
          </a>
        )}
        </div>
      </header>

      <Body className="gap-0.5 pt-3.5 lg:grid lg:grid-cols-2 lg:items-start lg:gap-16">
        <div className="flex flex-col gap-0.5">
        <SectionLabel>Details</SectionLabel>
        <InfoRows
          rows={[
            { label: "Season", value: im.season },
            { label: "Games", value: im.games },
            { label: "Teams", value: im.teams },
          ]}
        />

        {events.length > 0 && (
          <>
            <SectionLabel className="mt-3">Coming up</SectionLabel>
            {events.map((e) => (
              <EventRow key={e.id} event={e} />
            ))}
          </>
        )}

        </div>
        <div className="flex flex-col gap-0.5 lg:bg-mist lg:p-6">
        {im.standings.length > 0 && (
          <>
            <div className="mt-3 flex items-baseline justify-between lg:mt-0">
              <SectionLabel>{im.status === "live" ? "Standings" : "Last season"}</SectionLabel>
              <a href={IMLEAGUES_URL} target="_blank" rel="noopener noreferrer" className="text-meta font-semibold text-augie-navy">
                Stats on IMLeagues
              </a>
            </div>
            <ol>
              {im.standings.map((s, i) => (
                <li key={s.team} className="flex items-center gap-3 py-2">
                  <span
                    className={`flex size-6 items-center justify-center font-display font-bold ${
                      i === 0 ? "bg-augie-gold text-ink" : "text-slate"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className="grow font-display text-[17px] font-semibold">{s.team}</span>
                  <span className="font-display text-[17px] font-bold">{s.record}</span>
                </li>
              ))}
            </ol>
          </>
        )}
        </div>
      </Body>
    </>
  );
}
