"use client";

// Feed: All / IMs / Clubs / Following tabs and search filter the posts.

import { useEffect, useState } from "react";
import Link from "next/link";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { HeaderTabs } from "@/components/ui/Tabs";
import { SearchExpand } from "@/components/ui/SearchExpand";
import { Body, EventActions, EventSummary, PosterArt, SectionLabel } from "@/components/ui/blocks";
import { ReactBar } from "@/components/ui/interactive";
import { PageSkeleton } from "@/components/ui/Skeleton";
import { clearJustPosted, getJustPosted, useAllEvents } from "@/lib/local-posts";
import { dayKey, relativeDay, timeLabel, weekdayShort, daysBetween } from "@/lib/dates";
import { useToday } from "@/lib/today";
import { categoryLabel, isIm, type EventPost } from "@/lib/data";
import { useMe } from "@/lib/me";

const TABS = ["All", "IMs", "Clubs", "Following"] as const;
type Tab = (typeof TABS)[number];

function matches(tab: Tab, e: EventPost, following: string[]) {
  if (tab === "IMs") return isIm(e);
  if (tab === "Clubs") return !isIm(e);
  if (tab === "Following") return following.includes(e.orgSlug);
  return true;
}

// The soonest sign-up deadline in the next 2 days, for the strip under the header.
function nextDeadline(events: EventPost[], today: string) {
  return events
    .filter((e) => e.signupBy && daysBetween(today, e.signupBy) >= 0 && daysBetween(today, e.signupBy) <= 2)
    .sort((a, b) => a.signupBy!.localeCompare(b.signupBy!))[0];
}

function matchesSearch(q: string, e: EventPost) {
  const text = `${e.title} ${e.location} ${e.orgName}`.toLowerCase();
  return text.includes(q.trim().toLowerCase());
}

function deadlineText(e: EventPost, today: string) {
  const name = e.imName ?? e.title;
  return `${name} sign-ups close ${relativeDay(today, e.signupBy!)}, ${timeLabel(e.signupBy!)}`;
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
      <Link href={`/events/${e.id}`} className="text-ink">
        <EventSummary start={e.start} kicker={categoryLabel(e)} title={e.title} location={e.location} heading />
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
      <ReactBar eventId={e.id} likes={e.likes} />
    </article>
  );
}

export function FeedView() {
  const [tab, setTab] = useState<Tab>("All");
  const [q, setQ] = useState("");
  const searching = q.trim().length > 0;

  const today = useToday();
  const all = useAllEvents();
  const me = useMe();

  // Just published from New post: jump to it and say where it lives.
  const [posted] = useState(getJustPosted);
  useEffect(() => {
    if (!posted) return;
    clearJustPosted();
    document.getElementById(`post-${posted}`)?.scrollIntoView({ block: "start" });
  }, [posted, today]);

  if (!today) return <PageSkeleton />;

  // A post that was just published always shows, even with a past date.
  const upcoming = all.filter(
    (e) =>
      (dayKey(e.start) >= today || e.id === posted) && matches(tab, e, me.following) && (!searching || matchesSearch(q, e)),
  );
  const deadline = nextDeadline(all, today);
  const mine = all
    .filter((e) => dayKey(e.start) >= today && (me.addedToCalendar.includes(e.id) || me.saved.includes(e.id)))
    .slice(0, 4);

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
          {deadlineText(deadline, today)}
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
              <p className="py-10 text-center text-slate">
                {tab === "Following" ? "Follow a club or IM from Explore to see its posts here." : "Nothing coming up yet."}
              </p>
            )}
            <div className="flex flex-col gap-12 lg:gap-16 xl:grid xl:grid-cols-2 xl:items-start xl:gap-x-8">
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
                <span className="text-base font-semibold">{deadlineText(deadline, today)}</span>
              </Link>
            )}

            <section className="flex flex-col">
              <SectionLabel>On your calendar</SectionLabel>
              {mine.length === 0 && <p className="py-2.5 text-meta text-slate">Nothing added yet.</p>}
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
          </aside>
        </div>
      </Body>
    </>
  );
}
