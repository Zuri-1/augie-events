"use client";

// Feed screen content. Client-side because the All / IMs / Clubs / Following
// tabs filter the list as you tap them.

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { HeaderTabs } from "@/components/ui/Tabs";
import { SearchExpand } from "@/components/ui/SearchExpand";
import { Body, DateColumn, EventActions, PosterArt, SectionLabel } from "@/components/ui/blocks";
import { ReactBar } from "@/components/ui/interactive";
import { clearJustPosted, getJustPosted, isLocalPost, useAllEvents } from "@/lib/local-posts";
import { relativeDay, timeLabel, weekdayShort, daysBetween } from "@/lib/dates";
import {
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

/** One post: who and when on top, the poster, then sign up, calendar, like and save. */
function FeedPost({ event: e, justPosted = false }: { event: EventPost; justPosted?: boolean }) {
  return (
    <article id={`post-${e.id}`} className="flex scroll-mt-6 flex-col gap-3">
      {justPosted && (
        <p role="status" className="bg-ink px-4 py-3 text-sm text-paper">
          <b className="font-display font-bold text-augie-gold uppercase">Posted.</b> Only this browser can see it until the
          database is set up.
        </p>
      )}
      <Link href={`/events/${e.id}`} className="flex gap-4 text-ink">
        <DateColumn iso={e.start} />
        <div className="flex min-w-0 grow flex-col justify-center gap-[3px]">
          <div className="font-display text-meta font-semibold text-augie-navy uppercase">{categoryLabel(e)}</div>
          <h2 className="font-display text-[21px] leading-6 font-bold">{e.title}</h2>
          <div className="text-meta text-slate">
            {timeLabel(e.start)}, {e.location}
          </div>
        </div>
      </Link>
      {/* Full width on phones, like a poster on a wall. */}
      <Link href={`/events/${e.id}`} aria-label={`Open ${e.title}`} className="-mx-5 lg:mx-0">
        <PosterArt
          event={e}
          kicker={categoryLabel(e)}
          tag={e.signupBy ? `Sign-ups close ${weekdayShort(e.signupBy)}` : undefined}
        />
      </Link>
      <EventActions event={e} />
      <ReactBar likes={e.likes} saved={ME.saved.includes(e.id)} />
    </article>
  );
}

export function FeedView() {
  const [tab, setTab] = useState<Tab>("All");
  const [q, setQ] = useState("");
  const searching = q.trim().length > 0;

  const all = useAllEvents();
  // Posts made in this browser always show, whatever their date.
  const upcoming = all.filter(
    (e) =>
      (isLocalPost(e.id) || e.start.slice(0, 10) >= SAMPLE_TODAY) &&
      matches(tab, e) &&
      (!searching || matchesSearch(q, e)),
  );

  // Just published from New post: jump to it and say where it lives.
  const [posted] = useState(getJustPosted);
  useEffect(() => {
    if (!posted) return;
    clearJustPosted();
    document.getElementById(`post-${posted}`)?.scrollIntoView({ block: "start" });
  }, [posted]);
  const deadline = nextDeadline();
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
          {/* Main column: one poster post after another, soonest first. */}
          <div className="flex min-w-0 flex-col gap-4">
            {searching && (
              <p className="text-meta text-slate" role="status">
                {upcoming.length === 0
                  ? `No events match "${q}"`
                  : `${upcoming.length} ${upcoming.length === 1 ? "event matches" : "events match"} "${q}"`}
              </p>
            )}
            {!searching && upcoming.length === 0 && (
              <p className="py-10 text-center text-slate">Nothing here yet. Follow a club or IM from Explore.</p>
            )}
            <div className="flex flex-col gap-12 lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-8 lg:gap-y-16">
              {upcoming.map((e) => (
                <FeedPost key={e.id} event={e} justPosted={e.id === posted} />
              ))}
            </div>
          </div>

          {/* Laptop side rail */}
          <aside className="hidden lg:sticky lg:top-10 lg:flex lg:flex-col lg:gap-8">
            {deadline && (
              <Link href={`/events/${deadline.id}`} className="flex flex-col gap-1 bg-alert-tint px-5 py-4 text-alert">
                <span className="font-display text-sm font-bold uppercase">Deadline</span>
                <span className="text-base font-semibold">{deadlineText(deadline)}</span>
              </Link>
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
