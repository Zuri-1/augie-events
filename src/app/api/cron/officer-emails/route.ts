// The daily officer emails. Vercel calls this once a day (see vercel.json)
// with CRON_SECRET; anyone else is turned away. Until the email settings
// exist it only reports how many emails would go out.

import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import { adminClient } from "@/lib/supabase/admin";
import { emailConfigured, sendEmail } from "@/lib/send-email";
import { officerEmails, type ClubEvent, type EmailKind, type LogRow, type Officer } from "@/lib/officer-emails";
import { toCentral } from "@/lib/dates";

export const maxDuration = 60;

// Resend's free plan sends 100 a day. What's left goes out the next day.
const DAILY_LIMIT = 90;

type Club = { id: string; name: string; type: string; status: string };
type ExecRow = { orgs: Club | null; profiles: { email: string; officer_emails: boolean } | null };
type InviteRow = { email: string; orgs: Club | null };
type EventRow = { id: string; org_id: string; title: string; starts_at: string; location: string };

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const db = adminClient();
  if (!db) return Response.json({ error: "Supabase settings are missing" }, { status: 500 });

  const now = new Date();
  const [execs, invites, events, log] = await Promise.all([
    db.from("org_execs").select("orgs (id, name, type, status), profiles (email, officer_emails)"),
    db.from("exec_invites").select("email, orgs (id, name, type, status)"),
    db.from("events").select("id, org_id, title, starts_at, location").gte("starts_at", now.toISOString()),
    // Welcomes are kept for good; the rest only matter for about a month.
    db
      .from("email_log")
      .select("kind, email, ref, sent_at")
      .or(`kind.eq.welcome,sent_at.gte.${new Date(now.getTime() - 40 * 86_400_000).toISOString()}`),
  ]);
  const failed = execs.error ?? invites.error ?? events.error ?? log.error;
  if (failed) {
    console.error("Officer emails: couldn't read the database.", failed.message);
    return Response.json({ error: "Couldn't read the database" }, { status: 500 });
  }

  // One entry per person, with all their active clubs.
  const officers = new Map<string, Officer>();
  const add = (email: string, club: Club | null, signedIn: boolean, wantsEmails: boolean) => {
    if (!club || club.type !== "club" || club.status !== "active") return;
    const officer = officers.get(email) ?? { email, signedIn, wantsEmails, clubs: [] };
    officer.clubs.push({ id: club.id, name: club.name });
    officers.set(email, officer);
  };
  for (const r of execs.data as unknown as ExecRow[]) {
    if (r.profiles) add(r.profiles.email.toLowerCase(), r.orgs, true, r.profiles.officer_emails);
  }
  for (const r of invites.data as unknown as InviteRow[]) add(r.email, r.orgs, false, true);

  const due = officerEmails({
    today: toCentral(now.toISOString())!.slice(0, 10),
    siteUrl: `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "augie-events.vercel.app"}`,
    officers: [...officers.values()],
    events: (events.data as EventRow[]).flatMap((e): ClubEvent[] => {
      const start = toCentral(e.starts_at);
      return start ? [{ id: e.id, clubId: e.org_id, title: e.title, start, location: e.location }] : [];
    }),
    log: (log.data ?? []).map((l) => ({
      kind: l.kind as EmailKind,
      email: l.email as string,
      ref: l.ref as string,
      sentOn: toCentral(l.sent_at)!.slice(0, 10),
    })) satisfies LogRow[],
  });

  if (!emailConfigured()) {
    console.log(`Officer emails: ${due.length} due, none sent because the email settings are missing.`);
    return Response.json({ sending: false, due: due.length });
  }

  let sent = 0;
  let failures = 0;
  for (const email of due.slice(0, DAILY_LIMIT)) {
    // Write it down first. If a second run is going at the same time, its
    // copy of this row is refused and the email isn't sent twice.
    const rows = email.refs.map((ref) => ({ kind: email.kind, email: email.to, ref }));
    const claim = await db.from("email_log").insert(rows);
    if (claim.error) {
      if (claim.error.code !== "23505") failures++; // 23505: already there
      continue;
    }
    try {
      const key = createHash("sha256").update(`${email.kind} ${email.to} ${email.refs.join()}`).digest("hex");
      await sendEmail(email, key);
      sent++;
    } catch (e) {
      failures++;
      console.error("Officer emails: one didn't send.", e instanceof Error ? e.message : "");
      // Cross it off again so tomorrow's run retries it.
      for (const row of rows) await db.from("email_log").delete().match(row);
    }
  }
  console.log(`Officer emails: ${due.length} due, ${sent} sent, ${failures} failed.`);
  return Response.json({ sending: true, due: due.length, sent, failures });
}
