// Shared building blocks from DESIGN.md §7. Build once, reuse everywhere.
// None of these need the browser, so they work on server and client pages.

import Link from "next/link";
import { ArrowSquareOut } from "@phosphor-icons/react/ssr";
import { dateColumn, timeLabel } from "@/lib/dates";
import { googleCalendarUrl } from "@/lib/google-calendar";
import { categoryLabel, type EventPost, type ImStatus } from "@/lib/sample-data";

/* ---------- PosterBlock: ink block, gold tag, gold date column, uppercase title ---------- */

export function PosterBlock({
  event,
  tag,
  kicker,
  meta,
  size = "lg",
}: {
  event: Pick<EventPost, "start" | "posterTitle">;
  tag?: string; // gold tag top-left, e.g. "Sign-ups close Tue"
  kicker: string; // small label above the title, e.g. "IM · Rec Sports"
  meta: string; // line under the title
  size?: "lg" | "md";
}) {
  const d = dateColumn(event.start);
  return (
    <div className={`relative flex bg-ink text-paper ${size === "lg" ? "h-[214px]" : "h-[184px]"}`}>
      {tag && (
        <div className="absolute top-0 left-0 bg-augie-gold px-2.5 py-1 font-display text-sm font-bold text-ink uppercase">
          {tag}
        </div>
      )}
      <div className="w-[68px] shrink-0 self-end pb-[18px] pl-4 font-display">
        <div className="text-meta font-semibold text-soft">{d.day}</div>
        <div className="text-[46px] leading-[46px] font-bold text-augie-gold">{d.num}</div>
        <div className="text-meta font-semibold text-soft">{d.month}</div>
      </div>
      <div className="flex min-w-0 flex-col gap-1 self-end pr-4 pb-[18px] pl-1.5">
        <div className="text-label font-semibold text-soft uppercase">{kicker}</div>
        <div
          className={`font-display font-bold uppercase ${
            size === "lg" ? "text-[44px] leading-[44px]" : "text-poster"
          }`}
        >
          {event.posterTitle[0]}
          <br />
          {event.posterTitle[1]}
        </div>
        <div className="text-meta text-mute">{meta}</div>
      </div>
    </div>
  );
}

/* ---------- Date column + EventRow (the list pattern on white) ---------- */

export function DateColumn({ iso }: { iso: string }) {
  const d = dateColumn(iso);
  return (
    <div className="w-12 shrink-0 text-center font-display">
      <div className="text-meta font-semibold text-slate">{d.day}</div>
      <div className="text-[36px] leading-[38px] font-bold">{d.num}</div>
      <div className="text-meta font-semibold text-slate">{d.month}</div>
    </div>
  );
}

export function EventRow({ event, kicker }: { event: EventPost; kicker?: string }) {
  return (
    <Link href={`/events/${event.id}`} className="flex gap-4 py-3 text-ink">
      <DateColumn iso={event.start} />
      <div className="flex grow flex-col justify-center gap-[3px]">
        <div className="font-display text-meta font-semibold text-augie-navy uppercase">
          {kicker ?? categoryLabel(event)}
        </div>
        <div className="font-display text-[21px] leading-6 font-bold">{event.title}</div>
        <div className="text-meta text-slate">
          {timeLabel(event.start)} · {event.location}
        </div>
      </div>
    </Link>
  );
}

/* ---------- EventActions: always "Sign up" (or RSVP) + "+ Calendar" ---------- */

export function EventActions({ event }: { event: EventPost }) {
  return (
    <div className="flex gap-2.5">
      <a
        href={event.signupUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex flex-1 items-center justify-center gap-1.5 bg-ink py-3 text-[15px] font-semibold text-paper"
      >
        {event.signupLabel}
        <ArrowSquareOut size={16} aria-hidden />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
      <a
        href={googleCalendarUrl(event)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Add ${event.title} to Google Calendar`}
        className="flex w-32 shrink-0 items-center justify-center border-2 border-ink bg-paper py-2.5 text-[15px] font-semibold text-ink"
      >
        + Calendar
      </a>
    </div>
  );
}

/* ---------- ScoreModule: ink band, teams in Chakra Petch, scores in gold ---------- */

export function ScoreModule({
  label,
  home,
  away,
}: {
  label: string;
  home: { team: string; score: number };
  away: { team: string; score: number };
}) {
  return (
    <div className="-mx-5 flex items-center gap-3.5 bg-ink px-5 py-3 text-paper lg:mx-0">
      <div className="w-[84px] shrink-0 text-label font-semibold text-soft uppercase">{label}</div>
      <div className="grow font-display text-lg leading-[22px] font-semibold">
        {home.team}
        <br />
        {away.team}
      </div>
      <div className="text-right font-display text-[34px] leading-[38px] font-bold">
        <span className="text-augie-gold">{home.score}</span>
        <br />
        {away.score}
      </div>
    </div>
  );
}

/* ---------- StatusDot: 8px dot + word ---------- */

const STATUS: Record<ImStatus, { word: string; className: string; dot: string }> = {
  open: { word: "Open", className: "text-status-open", dot: "bg-status-open" },
  live: { word: "In season", className: "text-status-live", dot: "bg-status-live" },
  done: { word: "Finished", className: "text-status-done", dot: "bg-status-done" },
  soon: { word: "Not open yet", className: "text-slate", dot: "bg-slate" },
};

export function StatusDot({ status, onInk = false }: { status: ImStatus; onInk?: boolean }) {
  const s = STATUS[status];
  const color = onInk && status === "open" ? "text-status-open-on-ink" : s.className;
  const dot = onInk && status === "open" ? "bg-status-open-on-ink" : s.dot;
  return (
    <span className={`inline-flex items-center gap-1.5 text-meta font-semibold whitespace-nowrap ${color}`}>
      <span aria-hidden className={`size-2 rounded-full ${dot}`} />
      {s.word}
    </span>
  );
}

/* ---------- Small text pieces ---------- */

export function SectionLabel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <h2 className={`font-display text-sm font-semibold text-slate uppercase ${className}`}>{children}</h2>
  );
}

/** Square sport mark: ink square with gold letters. */
export function Mark({ children, size = 44 }: { children: React.ReactNode; size?: number }) {
  return (
    <div
      aria-hidden
      style={{ width: size, height: size }}
      className="flex shrink-0 items-center justify-center bg-ink font-display text-base font-bold text-augie-gold"
    >
      {children}
    </div>
  );
}

/** Label / value rows, e.g. When / Where / Teams. */
export function InfoRows({ rows }: { rows: { label: string; value: string; alert?: boolean }[] }) {
  return (
    <dl>
      {rows.map((r) => (
        <div key={r.label} className="flex py-2 text-sm">
          <dt className="w-[100px] shrink-0 text-slate">{r.label}</dt>
          <dd className={`font-semibold ${r.alert ? "text-alert" : ""}`}>{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Screen body: white area with the 20px phone margin. */
export function Body({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <main className={`flex grow flex-col px-5 pt-4 pb-6 lg:px-8 ${className}`}>{children}</main>;
}
