// Small date helpers. All sample times are Central time written without a
// zone (e.g. "2027-01-21T20:00"), so we read the parts straight from the
// string instead of letting the browser shift them to its own time zone.

const DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

function parts(iso: string) {
  const [date, time = "00:00"] = iso.split("T");
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  // Date.UTC keeps the weekday right no matter where the code runs.
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return { y, m, d, hh, mm, weekday };
}

const title = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

/** { day: "THU", num: 21, month: "JAN" } for the stacked date column */
export function dateColumn(iso: string) {
  const p = parts(iso);
  return { day: DAYS[p.weekday], num: p.d, month: MONTHS[p.m - 1] };
}

/** "8:00 PM", or "8 PM" when short */
export function timeLabel(iso: string, short = false) {
  const { hh, mm } = parts(iso);
  const h = hh % 12 === 0 ? 12 : hh % 12;
  const ampm = hh < 12 ? "AM" : "PM";
  if (short && mm === 0) return `${h} ${ampm}`;
  return `${h}:${String(mm).padStart(2, "0")} ${ampm}`;
}

/** "Thu, Jan 21" */
export function dayLabel(iso: string) {
  const p = parts(iso);
  return `${title(DAYS[p.weekday])}, ${title(MONTHS[p.m - 1])} ${p.d}`;
}

/** "Thu" */
export const weekdayShort = (iso: string) => title(DAYS[parts(iso).weekday]);

/** "Thu, Jan 21, 8-10 PM" */
export function whenLabel(start: string, end: string) {
  const s = parts(start);
  const e = parts(end);
  const sameHalf = s.hh < 12 === e.hh < 12;
  const startT = timeLabel(start, true);
  const endT = timeLabel(end, true);
  const range = sameHalf ? `${startT.replace(/ (AM|PM)$/, "")}-${endT}` : `${startT}-${endT}`;
  return `${dayLabel(start)}, ${range}`;
}

/** Just the date part, "2027-01-21" */
export const dayKey = (iso: string) => iso.slice(0, 10);

/** Whole days from `from` to `to` (date parts only). */
export function daysBetween(from: string, to: string) {
  const a = parts(from);
  const b = parts(to);
  return Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86_400_000);
}

/** "today", "tomorrow", or "Fri" for a deadline */
export function relativeDay(today: string, iso: string) {
  const n = daysBetween(today, iso);
  if (n === 0) return "today";
  if (n === 1) return "tomorrow";
  return weekdayShort(iso);
}

/** "2027-01-14" moved by n days. */
export function addDays(iso: string, n: number) {
  const p = parts(iso);
  return new Date(Date.UTC(p.y, p.m - 1, p.d + n)).toISOString().slice(0, 10);
}

/** "2027-01-21T20:00" moved by n hours, same format. */
export function addHours(iso: string, n: number) {
  const p = parts(iso);
  return new Date(Date.UTC(p.y, p.m - 1, p.d, p.hh + n, p.mm)).toISOString().slice(0, 16);
}

/** The 7 days (Mon-Sun) of the week that holds `iso`, as "YYYY-MM-DD". */
export function weekOf(iso: string) {
  const p = parts(iso);
  const mondayOffset = (p.weekday + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => addDays(iso, i - mondayOffset));
}

/** Full month name, "January" */
export function monthName(iso: string) {
  return new Date(Date.UTC(parts(iso).y, parts(iso).m - 1, 1)).toLocaleString("en-US", {
    month: "long",
    timeZone: "UTC",
  });
}

/** Dates the app can show. The database has the same limits (migration 11). */
export const inRange = (iso: string) => /^20[2-9]\d-/.test(iso);

/**
 * "2027-01-21T20:00" in Rock Island time → an exact moment for the database
 * ("2027-01-22T02:00:00.000Z"). Handles daylight saving.
 */
export function fromCentral(local: string) {
  const p = parts(local);
  const asUtc = Date.UTC(p.y, p.m - 1, p.d, p.hh, p.mm);
  // How far Chicago is behind UTC at about that moment (5 or 6 hours).
  const offsetAt = (ms: number) => {
    const f = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", timeZoneName: "longOffset" });
    const name = f.formatToParts(new Date(ms)).find((x) => x.type === "timeZoneName")?.value ?? "GMT-06:00";
    const m = name.match(/GMT([+-])(\d{2}):(\d{2})/);
    return m ? (m[1] === "-" ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3])) : -360;
  };
  const first = asUtc - offsetAt(asUtc) * 60_000;
  return new Date(asUtc - offsetAt(first) * 60_000).toISOString();
}

// Database timestamps → "2027-01-21T20:00" in Rock Island time, the format
// the helpers above expect. Undefined for a missing date, or one
// the app can't show (Postgres allows "infinity" and the year 20270).
const CENTRAL = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Chicago",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function toCentral(timestamp: string | null): string | undefined {
  const date = new Date(timestamp ?? NaN);
  if (Number.isNaN(date.getTime())) return undefined;
  const p = Object.fromEntries(CENTRAL.formatToParts(date).map((x) => [x.type, x.value]));
  const iso = `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
  return inRange(iso) ? iso : undefined;
}
