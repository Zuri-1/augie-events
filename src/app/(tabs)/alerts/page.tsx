// ALERTS (/alerts, desktop sidebar only)
// Why it exists: deadlines are the part of the old emails that actually
// mattered. Alerts keeps the "closes tomorrow" and "new post from a club you
// follow" nudges in one list, so nothing important hides in the feed.
import Link from "next/link";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Body, SectionLabel } from "@/components/ui/blocks";
import { daysBetween, relativeDay, timeLabel } from "@/lib/dates";
import { EVENTS, ME, SAMPLE_TODAY, getIm, getOrg } from "@/lib/sample-data";

export default function AlertsPage() {
  const deadlines = EVENTS.filter(
    (e) => e.signupBy && daysBetween(SAMPLE_TODAY, e.signupBy) >= 0 && daysBetween(SAMPLE_TODAY, e.signupBy) <= 7,
  )
    .filter((e, i, list) => list.findIndex((x) => x.signupBy === e.signupBy) === i)
    .sort((a, b) => a.signupBy!.localeCompare(b.signupBy!));
  const fromFollowed = EVENTS.filter((e) => ME.following.includes(e.orgSlug) && !e.signupBy);

  return (
    <>
      <ScreenHeader title="Alerts" />
      <Body className="gap-1">
        <SectionLabel>Deadlines</SectionLabel>
        {deadlines.map((e) => (
          <Link key={e.id} href={`/events/${e.id}`} className="flex items-center gap-3 py-3 text-ink">
            <span aria-hidden className="size-2 shrink-0 rounded-full bg-alert" />
            <span className="grow">
              <span className="font-semibold">{getIm(e.imSlug ?? "")?.name ?? e.title}</span> sign-ups close{" "}
              {relativeDay(SAMPLE_TODAY, e.signupBy!)}, {timeLabel(e.signupBy!)}
            </span>
          </Link>
        ))}

        <SectionLabel className="mt-6">New from clubs you follow</SectionLabel>
        {fromFollowed.map((e) => (
          <Link key={e.id} href={`/events/${e.id}`} className="flex items-center gap-3 py-3 text-ink">
            <span aria-hidden className="size-2 shrink-0 rounded-full bg-augie-navy" />
            <span className="grow">
              <span className="font-semibold">{getOrg(e.orgSlug)?.name}</span> posted {e.title}
            </span>
          </Link>
        ))}
      </Body>
    </>
  );
}
