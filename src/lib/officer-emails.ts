// Works out which officer emails are due today, and what each one says.
// - welcome:  once, when someone is made an Exec
// - tomorrow: the day before their club's event
// - quiet:    at most once a month, when their club has nothing coming up
// This file only decides. The daily job in src/app/api/cron/officer-emails
// reads the database, calls this, and sends the result.

import { dayKey, dayLabel, daysBetween, addDays, timeLabel } from "./dates";

export type EmailKind = "welcome" | "tomorrow" | "quiet";

export type Officer = {
  email: string;
  signedIn: boolean; // false while they're only on the waiting list
  wantsEmails: boolean;
  clubs: { id: string; name: string }[];
};

export type ClubEvent = { id: string; clubId: string; title: string; start: string; location: string };
export type LogRow = { kind: EmailKind; email: string; ref: string; sentOn: string }; // sentOn: "2027-01-14"

export type OfficerEmail = {
  kind: EmailKind;
  to: string;
  refs: string[]; // what to write in email_log, so it's never sent twice
  subject: string;
  text: string;
  html: string;
};

const QUIET_EVERY_DAYS = 30;
// No "nothing posted" nudges over winter break or summer.
const MONTHS_OFF = ["06", "07", "08", "12"];

const list = (names: string[]) =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The same words as plain text and as a simple page: blue band, one button. */
function layout(lines: string[], button: { label: string; url: string }, footer: string) {
  const p = (s: string, style: string) => `<p style="margin:0 0 16px;${style}">${escapeHtml(s)}</p>`;
  return {
    text: [...lines, `${button.label}: ${button.url}`, footer].join("\n\n"),
    html: `<!doctype html><html><head><meta name="viewport" content="width=device-width"></head><body style="margin:0;background:#FFFFFF;color:#002F6C;font-family:Archivo,Arial,sans-serif">
<div style="max-width:560px;margin:0 auto">
<div style="background:#002F6C;color:#FFFFFF;padding:20px 24px;font-family:'Chakra Petch',Archivo,Arial,sans-serif;font-size:22px;font-weight:700;text-transform:uppercase">Augie Events</div>
<div style="padding:28px 24px">
${lines.map((l) => p(l, "font-size:16px;line-height:24px")).join("\n")}
<p style="margin:24px 0 32px"><a href="${escapeHtml(button.url)}" style="display:inline-block;background:#FFDD00;color:#002F6C;padding:13px 22px;font-size:15px;font-weight:600;text-decoration:none">${escapeHtml(button.label)}</a></p>
${p(footer, "font-size:13px;line-height:18px;color:#4A5260")}
</div></div></body></html>`,
  };
}

export function officerEmails({
  today,
  siteUrl,
  officers,
  events,
  log,
}: {
  today: string; // "2027-01-14" in Rock Island
  siteUrl: string;
  officers: Officer[];
  events: ClubEvent[]; // everything from today on
  log: LogRow[];
}): OfficerEmail[] {
  const sent = new Set(log.map((l) => `${l.kind} ${l.email} ${l.ref}`));
  const footer = `You get this because you're a club officer on Augie Events. Turn these emails off on your Me page: ${siteUrl}/me`;
  const tomorrow = addDays(today, 1);
  const welcomes: OfficerEmail[] = [];
  const reminders: OfficerEmail[] = [];
  const nudges: OfficerEmail[] = [];

  for (const o of officers) {
    // Welcome: one email even if they run several clubs.
    const fresh = o.clubs.filter((c) => !sent.has(`welcome ${o.email} ${c.id}`));
    if (fresh.length && o.wantsEmails) {
      const names = list(fresh.map((c) => c.name));
      welcomes.push({
        kind: "welcome",
        to: o.email,
        refs: fresh.map((c) => c.id),
        subject: `You can now post for ${names} on Augie Events`,
        ...layout(
          [
            `You've been added as an officer of ${names} on Augie Events, the one place Augustana students see club and IM events.`,
            "Upload your poster, add the date, time and place, and it shows up in everyone's feed.",
            `Sign in with this email address (${o.email}) to get started.`,
          ],
          o.signedIn
            ? { label: "Post your first event", url: `${siteUrl}/post/new` }
            : { label: "Sign in and post", url: `${siteUrl}/` },
          "Not an officer of this club? Ignore this email and nothing more will be sent until you sign in.",
        ),
      });
    }

    // The rest only go to people who have signed in and want them.
    if (!o.signedIn || !o.wantsEmails) continue;

    for (const e of events) {
      const club = o.clubs.find((c) => c.id === e.clubId);
      // The date is part of the ref, so a moved event gets a new reminder.
      const ref = `${e.id} ${dayKey(e.start)}`;
      if (!club || dayKey(e.start) !== tomorrow || sent.has(`tomorrow ${o.email} ${ref}`)) continue;
      reminders.push({
        kind: "tomorrow",
        to: o.email,
        refs: [ref],
        subject: `Tomorrow: ${e.title}`,
        ...layout(
          [
            `${e.title} (${club.name}) is tomorrow.`,
            `When: ${dayLabel(e.start)} at ${timeLabel(e.start)}`,
            `Where: ${e.location || "No place listed"}`,
            "If something is wrong, open the post, delete it, and post it again with the right details.",
          ],
          { label: "Check your post", url: `${siteUrl}/events/${e.id}` },
          footer,
        ),
      });
    }

    // Quiet clubs: give new officers a month first, then at most one a month.
    const busy = new Set(events.map((e) => e.clubId));
    const settled = (clubId: string) =>
      log.some(
        (l) =>
          l.kind === "welcome" && l.email === o.email && l.ref === clubId && daysBetween(l.sentOn, today) >= QUIET_EVERY_DAYS,
      );
    const nudgedLately = log.some(
      (l) => l.kind === "quiet" && l.email === o.email && daysBetween(l.sentOn, today) < QUIET_EVERY_DAYS,
    );
    const quiet = o.clubs.filter((c) => !busy.has(c.id) && settled(c.id));
    if (quiet.length && !nudgedLately && !MONTHS_OFF.includes(today.slice(5, 7))) {
      const names = list(quiet.map((c) => c.name));
      nudges.push({
        kind: "quiet",
        to: o.email,
        refs: [today],
        subject: `Anything coming up for ${names}?`,
        ...layout(
          [
            `${names} ${quiet.length === 1 ? "has" : "have"} no upcoming events on Augie Events.`,
            "If you have a practice, game or meeting planned, post it so students can find it. If not, there's nothing you need to do.",
          ],
          { label: "Post an event", url: `${siteUrl}/post/new` },
          footer,
        ),
      });
    }
  }

  // Most urgent first, in case the day's sending limit runs out.
  return [...reminders, ...welcomes, ...nudges];
}
