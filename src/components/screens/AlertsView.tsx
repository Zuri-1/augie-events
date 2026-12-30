"use client";

// Alerts: sign-up deadlines in the next week and new posts from followed clubs.

import Link from "next/link";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Body, SectionLabel } from "@/components/ui/blocks";
import { PageSkeleton } from "@/components/ui/Skeleton";
import { dayKey, daysBetween, relativeDay, timeLabel } from "@/lib/dates";
import { useMe } from "@/lib/me";
import { useAllEvents } from "@/lib/local-posts";
import { useToday } from "@/lib/today";

export function AlertsView() {
  const today = useToday();
  const all = useAllEvents();
  const me = useMe();
  if (!today) return <PageSkeleton poster={false} />;

  const deadlines = all
    .filter((e) => e.signupBy && daysBetween(today, e.signupBy) >= 0 && daysBetween(today, e.signupBy) <= 7)
    // One line per IM deadline, even if several of its events share it.
    .filter((e, i, list) => !e.imSlug || list.findIndex((x) => x.imSlug === e.imSlug && x.signupBy === e.signupBy) === i)
    .sort((a, b) => a.signupBy!.localeCompare(b.signupBy!));
  const fromFollowed = all.filter((e) => me.following.includes(e.orgSlug) && !deadlines.includes(e) && dayKey(e.start) >= today);

  return (
    <>
      <ScreenHeader title="Alerts" />
      <Body className="gap-1">
        <SectionLabel>Deadlines</SectionLabel>
        {deadlines.length === 0 && <p className="py-3 text-slate">No sign-ups closing this week.</p>}
        {deadlines.map((e) => (
          <Link key={e.id} href={`/events/${e.id}`} className="flex items-center gap-3 py-3 text-ink">
            <span aria-hidden className="size-2 shrink-0 rounded-full bg-alert" />
            <span className="grow">
              <span className="font-semibold">{e.imName ?? e.title}</span> sign-ups close{" "}
              {relativeDay(today, e.signupBy!)}, {timeLabel(e.signupBy!)}
            </span>
          </Link>
        ))}

        <SectionLabel className="mt-6">New from clubs you follow</SectionLabel>
        {fromFollowed.length === 0 && <p className="py-3 text-slate">Nothing new.</p>}
        {fromFollowed.map((e) => (
          <Link key={e.id} href={`/events/${e.id}`} className="flex items-center gap-3 py-3 text-ink">
            <span aria-hidden className="size-2 shrink-0 rounded-full bg-augie-navy" />
            <span className="grow">
              <span className="font-semibold">{e.orgName}</span> posted {e.title}
            </span>
          </Link>
        ))}
      </Body>
    </>
  );
}
