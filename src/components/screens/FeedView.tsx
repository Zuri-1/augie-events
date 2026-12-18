"use client";

// Feed screen content. Client-side because the All / IMs / Clubs / Following
// tabs filter the list as you tap them.

import { useState } from "react";
import Link from "next/link";
import { MagnifyingGlass } from "@phosphor-icons/react/ssr";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { HeaderTabs } from "@/components/ui/Tabs";
import { Body, EventActions, EventRow, PosterBlock, ScoreModule } from "@/components/ui/blocks";
import { relativeDay, timeLabel, weekdayShort, daysBetween } from "@/lib/dates";
import {
  EVENTS,
  LATEST_SCORE,
  ME,
  SAMPLE_TODAY,
  categoryLabel,
  eventsByDate,
  getIm,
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

export function FeedView() {
  const [tab, setTab] = useState<Tab>("All");

  const upcoming = eventsByDate().filter((e) => e.start.slice(0, 10) >= SAMPLE_TODAY && matches(tab, e));
  const featured = upcoming.find((e) => e.featured) ?? upcoming[0];
  const rest = upcoming.filter((e) => e !== featured);
  const deadline = nextDeadline();
  const showScore = tab === "All" || tab === "IMs" || tab === "Following";

  return (
    <>
      <ScreenHeader
        title="Augie Events"
        action={
          <Link href="/explore" aria-label="Search" className="flex size-11 items-center justify-center text-paper">
            <MagnifyingGlass size={22} aria-hidden />
          </Link>
        }
      >
        <HeaderTabs label="Filter the feed" tabs={TABS} active={tab} onSelect={setTab} />
      </ScreenHeader>

      {deadline && (
        <Link
          href={`/events/${deadline.id}`}
          className="flex items-center gap-2 bg-mist px-5 py-2.5 text-meta font-semibold lg:px-8"
        >
          <span aria-hidden className="size-2 shrink-0 rounded-full bg-alert" />
          {getIm(deadline.imSlug ?? "")?.name ?? deadline.title} sign-ups close{" "}
          {relativeDay(SAMPLE_TODAY, deadline.signupBy!)}, {timeLabel(deadline.signupBy!)}
        </Link>
      )}

      <Body className="gap-4">
        {featured ? (
          <div className="flex flex-col gap-2.5">
            <Link href={`/events/${featured.id}`} aria-label={featured.title}>
              <PosterBlock
                event={featured}
                tag={featured.signupBy ? `Sign-ups close ${weekdayShort(featured.signupBy)}` : undefined}
                kicker={categoryLabel(featured)}
                meta={`${timeLabel(featured.start)} · ${featured.location}${featured.teams ? ` · teams of ${featured.teams.split(" ")[0]}` : ""}`}
              />
            </Link>
            <EventActions event={featured} />
          </div>
        ) : (
          <p className="py-10 text-center text-slate">Nothing here yet. Follow a club or IM from Explore.</p>
        )}

        {showScore && <ScoreModule {...LATEST_SCORE} />}

        <div className="flex flex-col">
          {rest.map((e) => (
            <EventRow key={e.id} event={e} />
          ))}
        </div>

        <p className="text-center text-meta text-slate">
          Showing {upcoming.length} of {EVENTS.length} sample events
        </p>
      </Body>
    </>
  );
}
