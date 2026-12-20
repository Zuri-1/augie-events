// Shared pieces from DESIGN.md §7. None need the browser, so server and
// client screens can both use them.

import Link from "next/link";
import { ArrowSquareOut } from "@phosphor-icons/react/ssr";
import { dateColumn, timeLabel } from "@/lib/dates";
import { googleCalendarUrl } from "@/lib/google-calendar";
import { categoryLabel, type EventPost, type ImStatus } from "@/lib/sample-data";

/* ---------- Wide-screen container ----------
   On laptops every screen lines up on one 1200px column next to the sidebar. */
export const WIDE = "mx-auto w-full max-w-[1200px]";

/** Shared look for the 44px icon buttons in the ink header. */
export const HEADER_ICON = "flex size-11 shrink-0 items-center justify-center text-paper";

/** "Ski and Snowboard Club" → "SSC", for the square marks. */
export const initials = (name: string) =>
  name
    .split(" ")
    .filter((w) => w !== "and")
    .map((w) => w[0])
    .join("")
    .slice(0, 3);

/* ---------- PosterBlock: ink block, gold tag, gold date column, uppercase title ---------- */

export function PosterBlock({
  event,
  tag,
  kicker,
  meta,
}: {
  event: Pick<EventPost, "start" | "posterTitle">;
  tag?: string; // e.g. "Sign-ups close Tue"
  kicker: string; // e.g. "Intramurals"
  meta: string;
}) {
  const d = dateColumn(event.start);
  return (
    <div className="relative flex h-[184px] bg-ink text-paper">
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
        <div className="font-display text-poster font-bold uppercase">
          {event.posterTitle[0]}
          <br />
          {event.posterTitle[1]}
        </div>
        <div className="text-meta text-mute">{meta}</div>
      </div>
    </div>
  );
}

/* ---------- PosterArt: the poster itself, the heart of every post ----------
   Shows the uploaded poster at its own shape. Posts without one get a
   typographic stand-in in the house style, so the feed never has a hole. */

export function PosterArt({
  event,
  kicker,
  tag,
  className = "",
}: {
  event: Pick<EventPost, "start" | "posterTitle" | "title" | "poster">;
  kicker: string;
  tag?: string;
  className?: string;
}) {
  const d = dateColumn(event.start);
  return (
    <div className={`flex w-full flex-col bg-ink @container ${className}`}>
      {/* The deadline tag sits on top of the poster, never over its artwork. */}
      {tag && (
        <div className="self-start bg-augie-gold px-2.5 py-1 font-display text-sm font-bold text-ink uppercase lg:px-3 lg:py-1.5">
          {tag}
        </div>
      )}
      {event.poster ? (
        // Plain <img>: uploads are local files with no size known ahead of time.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={event.poster} alt={`Poster for ${event.title}`} className="block h-auto w-full" />
      ) : (
        <div className="flex aspect-[4/5] flex-col justify-end gap-2 p-6 text-paper lg:p-8">
          <div className="text-label font-semibold text-soft uppercase lg:text-sm">{kicker}</div>
          <div className="font-display text-[clamp(28px,12cqw,64px)] leading-[0.95] font-bold break-words uppercase">
            {event.posterTitle[0]}
            <br />
            {event.posterTitle[1]}
          </div>
          <div className="font-display text-2xl font-bold text-augie-gold uppercase">
            {d.day} {d.month} {d.num}
          </div>
        </div>
      )}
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

/** Date column, then who posted, the title, and time and place. */
export function EventSummary({
  start,
  kicker,
  title,
  location,
  heading = false,
}: {
  start: string;
  kicker: string;
  title: string;
  location: string;
  heading?: boolean; // the feed uses the title as each post's heading
}) {
  const Title = heading ? "h2" : "div";
  return (
    <div className="flex gap-4">
      <DateColumn iso={start} />
      <div className="flex min-w-0 grow flex-col justify-center gap-[3px]">
        <div className="font-display text-meta font-semibold text-augie-navy uppercase">{kicker}</div>
        <Title className="font-display text-[21px] leading-6 font-bold">{title}</Title>
        <div className="text-meta text-slate">
          {timeLabel(start)}, {location}
        </div>
      </div>
    </div>
  );
}

export function EventRow({ event, kicker }: { event: EventPost; kicker?: string }) {
  return (
    <Link href={`/events/${event.id}`} className="py-3 text-ink">
      <EventSummary
        start={event.start}
        kicker={kicker ?? categoryLabel(event)}
        title={event.title}
        location={event.location}
      />
    </Link>
  );
}

/* ---------- EventActions: always "Sign up" (or RSVP) + "+ Calendar" ---------- */

export function EventActions({ event }: { event: EventPost }) {
  return (
    <div className="flex gap-2.5">
      {event.signupUrl && (
        <a
          href={event.signupUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-1 items-center justify-center gap-1.5 bg-ink py-3 text-[15px] font-semibold text-paper hover:bg-augie-navy lg:py-4 lg:text-base"
        >
          {event.signupLabel}
          <ArrowSquareOut size={16} aria-hidden />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      )}
      <a
        href={googleCalendarUrl(event)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Add ${event.title} to Google Calendar`}
        className={`flex shrink-0 items-center justify-center border-2 border-ink bg-paper py-2.5 text-[15px] font-semibold text-ink hover:bg-mist lg:py-3.5 lg:text-base ${
          event.signupUrl ? "w-32 lg:w-36" : "flex-1"
        }`}
      >
        + Calendar
      </a>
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
        <div key={r.label} className="flex py-2 text-sm lg:py-2.5 lg:text-base">
          <dt className="w-[100px] shrink-0 text-slate lg:w-[130px]">{r.label}</dt>
          <dd className={`font-semibold ${r.alert ? "text-alert" : ""}`}>{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Screen body: white area with the 20px phone margin. */
export function Body({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <main className="flex grow flex-col px-5 pt-4 pb-6 lg:px-10 lg:pt-10 lg:pb-16">
      <div className={`${WIDE} handoff flex grow flex-col ${className}`}>{children}</div>
    </main>
  );
}
