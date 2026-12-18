"use client";

// Feed screen content. Client-side because the All / IMs / Clubs / Following
// tabs filter the list as you tap them.

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { HeaderTabs } from "@/components/ui/Tabs";
import { SearchExpand } from "@/components/ui/SearchExpand";
import { Body, EventActions, EventRow, PosterBlock, ScoreModule, SectionLabel } from "@/components/ui/blocks";
import { relativeDay, timeLabel, weekdayShort, daysBetween } from "@/lib/dates";
import {
  LATEST_SCORE,
  ME,
  SAMPLE_TODAY,
  categoryLabel,
  eventsByDate,
  getIm,
  getOrg,
  isIm,
  type EventPost,
} from "@/lib/sample-data";

const TABS = ["All", "IMs", "Clubs", "Following"] as const;
type Tab = (typeof TABS)[number];

function matches(tab: Tab, e: EventPost) {
  if (tab === "IMs") return isIm(e);
  if (tab === "Clubs") return !isIm(e);
  if (tab === "Following") return ME.following.includes(e.orgSlug);
  return true;
}

// The soonest sign-up deadline in the next 2 days, for the strip under the header.
function nextDeadline() {
  return eventsByDate()
    .filter((e) => e.signupBy && daysBetween(SAMPLE_TODAY, e.signupBy) >= 0 && daysBetween(SAMPLE_TODAY, e.signupBy) <= 2)
    .sort((a, b) => a.signupBy!.localeCompare(b.signupBy!))[0];
}

function matchesSearch(q: string, e: EventPost) {
  const text = `${e.title} ${e.location} ${getOrg(e.orgSlug)?.name ?? ""}`.toLowerCase();
  return text.includes(q.trim().toLowerCase());
}

function deadlineText(e: EventPost) {
  const name = getIm(e.imSlug ?? "")?.name ?? e.title;
  return `${name} sign-ups close ${relativeDay(SAMPLE_TODAY, e.signupBy!)}, ${timeLabel(e.signupBy!)}`;
}

export function FeedView() {
  const [tab, setTab] = useState<Tab>("All");
  const [q, setQ] = useState("");
  const searching = q.trim().length > 0;

  const upcoming = eventsByDate().filter(
    (e) => e.start.slice(0, 10) >= SAMPLE_TODAY && matches(tab, e) && (!searching || matchesSearch(q, e)),
  );
  // While searching, skip the big poster and just list what matches.
  const featured = searching ? undefined : (upcoming.find((e) => e.featured) ?? upcoming[0]);
  const rest = upcoming.filter((e) => e !== featured);
  const deadline = nextDeadline();
  const showScore = tab === "All" || tab === "IMs" || tab === "Following";
  const mine = eventsByDate().filter((e) => ME.addedToCalendar.includes(e.id) || ME.saved.includes(e.id)).slice(0, 4);

  return (
    <>
      <ScreenHeader
        title="Augie Events"
        action={<SearchExpand value={q} onChange={setQ} placeholder="Search events, clubs, places" />}
      >
        <HeaderTabs label="Filter the feed" tabs={TABS} active={tab} onSelect={setTab} />
      </ScreenHeader>

      {/* Phone: deadline strip under the header. Laptop: it moves to the side rail. */}
      {deadline && (
        <Link
          href={`/events/${deadline.id}`}
          className="flex items-center gap-2 bg-mist px-5 py-2.5 text-meta font-semibold lg:hidden"
        >
          <span aria-hidden className="size-2 shrink-0 rounded-full bg-alert" />
          {deadlineText(deadline)}
        </Link>
      )}

      <Body>
        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-12">
          {/* Main column */}
          <div className="flex min-w-0 flex-col gap-4 lg:gap-10">
            {featured ? (
              <div className="flex flex-col gap-2.5 lg:gap-3">
                <Link href={`/events/${featured.id}`} aria-label={featured.title}>
                  <PosterBlock
                    size="hero"
                    event={featured}
                    tag={featured.signupBy ? `Sign-ups close ${weekdayShort(featured.signupBy)}` : undefined}
                    kicker={categoryLabel(featured)}
                    meta={`${timeLabel(featured.start)}, ${featured.location}${featured.teams ? `, teams of ${featured.teams.split(" ")[0]}` : ""}`}
                  />
                </Link>
                <EventActions event={featured} />
              </div>
            ) : searching ? (
              <p className="text-meta text-slate" role="status">
                {upcoming.length === 0
                  ? `No events match "${q}"`
                  : `${upcoming.length} ${upcoming.length === 1 ? "event matches" : "events match"} "${q}"`}
              </p>
            ) : (
              <p className="py-10 text-center text-slate">Nothing here yet. Follow a club or IM from Explore.</p>
            )}

            {showScore && (
              <div className="lg:hidden">
                <ScoreModule {...LATEST_SCORE} />
              </div>
            )}

            <section className="flex flex-col">
              {!searching && <SectionLabel className="hidden lg:mb-2 lg:block lg:text-base">Coming up</SectionLabel>}
              <div className="flex flex-col lg:grid lg:grid-cols-2 lg:gap-x-10 lg:gap-y-2">
                {rest.map((e) => (
                  <EventRow key={e.id} event={e} />
                ))}
              </div>
            </section>
          </div>

          {/* Laptop side rail */}
          <aside className="hidden lg:sticky lg:top-10 lg:flex lg:flex-col lg:gap-8">
            {deadline && (
              <Link href={`/events/${deadline.id}`} className="flex flex-col gap-1 bg-alert-tint px-5 py-4 text-alert">
                <span className="font-display text-sm font-bold uppercase">Deadline</span>
                <span className="text-base font-semibold">{deadlineText(deadline)}</span>
              </Link>
            )}

            {showScore && (
              <section className="flex flex-col gap-2">
                <SectionLabel>Latest score</SectionLabel>
                <ScoreModule {...LATEST_SCORE} />
              </section>
            )}

            <section className="flex flex-col">
              <SectionLabel>On your calendar</SectionLabel>
              {mine.map((e) => (
                <Link key={e.id} href={`/events/${e.id}`} className="flex items-baseline gap-3 py-2.5 text-ink">
                  <span className="w-[86px] shrink-0 font-display text-sm font-bold uppercase">
                    {weekdayShort(e.start)} {timeLabel(e.start, true)}
                  </span>
                  <span className="font-display text-base font-semibold">{e.title}</span>
                </Link>
              ))}
              <Link href="/calendar" className="mt-1 text-sm font-semibold text-augie-navy">
                Open the calendar
              </Link>
            </section>

            <div className="flex items-center gap-3 bg-mist p-4">
              <Image src="/brand/seal-navy.png" alt="Augustana College seal" width={48} height={48} />
              <p className="text-meta text-slate">
                Every IM and club event at Augustana, in one feed.
              </p>
            </div>
          </aside>
        </div>
      </Body>
    </>
  );
}
