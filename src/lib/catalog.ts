// Reads groups, IMs and events from Supabase on the server and turns the rows
// into the shapes in data.ts. The result is cached for a few minutes and
// shared by every visitor ("use cache"), so pages load instantly and a new
// post shows up within about a minute.
// If Supabase isn't set up yet (no .env.local, or the SQL hasn't been run),
// the lists are just empty and the app still works.

import { cacheLife, cacheTag } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { listReader, publicClient } from "./supabase/public";
import { inRange } from "./dates";
import { httpsLink, imleaguesLink, posterFile, signupLabel } from "./links";
import { EMPTY_CATALOG, type Catalog, type EventPost, type Im, type Org, type OrgType } from "./data";

// Database timestamps → "2027-01-21T20:00" in Rock Island time, the format
// the date helpers in dates.ts expect. Undefined for a missing date, or one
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

function toCentral(timestamp: string | null): string | undefined {
  const date = new Date(timestamp ?? NaN);
  if (Number.isNaN(date.getTime())) return undefined;
  const p = Object.fromEntries(CENTRAL.formatToParts(date).map((x) => [x.type, x.value]));
  const iso = `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
  return inRange(iso) ? iso : undefined;
}

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();

type OrgRow = {
  id: string;
  slug: string;
  name: string;
  type: OrgType;
  category: string;
  description: string;
  meets: string;
  member_count: number;
  instagram: string | null;
  org_officers: { name: string; title: string; email: string | null; sort_order: number }[];
};

type ImRow = {
  id: string;
  slug: string;
  name: string;
  mark: string;
  status: Im["status"];
  status_note: string;
  signup_by: string | null;
  season: string;
  games: string;
  teams: string;
  imleagues_url: string | null;
};

type EventRow = {
  id: string;
  org_id: string;
  im_id: string | null;
  title: string;
  poster_line1: string;
  poster_line2: string;
  poster_url: string | null;
  starts_at: string;
  ends_at: string;
  location: string;
  location_note: string | null;
  teams: string | null;
  description: string;
  signup_by: string | null;
  signup_url: string;
  like_count: number;
};

const toOrg = (r: OrgRow): Org => ({
  id: r.id,
  slug: r.slug,
  name: r.name,
  type: r.type,
  category: r.category,
  blurb: r.description,
  members: r.member_count,
  meets: r.meets,
  instagram: r.instagram ?? undefined,
  officers: [...r.org_officers]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((o) => ({ name: o.name, initials: initialsOf(o.name), title: o.title, email: o.email ?? undefined })),
});

const toIm = (r: ImRow): Im => ({
  id: r.id,
  slug: r.slug,
  name: r.name,
  mark: r.mark,
  status: r.status,
  statusNote: r.status_note,
  signupBy: toCentral(r.signup_by),
  season: r.season,
  games: r.games,
  teams: r.teams,
  imleaguesUrl: imleaguesLink(r.imleagues_url),
});

function toEvent(r: EventRow, orgs: Map<string, Org>, ims: Map<string, Im>): EventPost | null {
  const org = orgs.get(r.org_id);
  if (!org) return null; // its group is inactive
  const start = toCentral(r.starts_at);
  const end = toCentral(r.ends_at);
  if (!start || !end) {
    // Leave out the one bad post instead of breaking every page.
    console.error(`Skipped event ${r.id}: its dates can't be shown.`);
    return null;
  }
  // Links and posters that don't pass the checks in links.ts are left off.
  const signupUrl = httpsLink(r.signup_url);
  const im = r.im_id ? ims.get(r.im_id) : undefined;
  return {
    id: r.id,
    title: r.title,
    posterTitle: [r.poster_line1 || r.title, r.poster_line2],
    poster: posterFile(r.poster_url) ? (r.poster_url ?? undefined) : undefined,
    orgSlug: org.slug,
    orgName: org.name,
    orgType: org.type,
    imSlug: im?.slug,
    imName: im?.name,
    start,
    end,
    location: r.location,
    locationNote: r.location_note ?? undefined,
    teams: r.teams ?? undefined,
    blurb: r.description,
    signupBy: toCentral(r.signup_by),
    signupUrl: signupUrl ?? "",
    signupLabel: signupLabel(org.type, signupUrl),
    likes: r.like_count,
  };
}

/** Every active group, IM and event, soonest event first. */
export async function getCatalog(): Promise<Catalog> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");

  const reader = listReader();
  const everyone = publicClient();
  if (!everyone) return EMPTY_CATALOG;

  // The server key first; the public key covers a database where file 16
  // (supabase/migrations) hasn't been run yet.
  let lists = await readLists(reader ?? everyone);
  if (lists.error && reader) lists = await readLists(everyone);
  if (lists.error) {
    // Most likely the SQL in supabase/migrations hasn't been run yet.
    console.error("Supabase: couldn't load events.", lists.error.message);
    return EMPTY_CATALOG;
  }

  const orgs = (lists.orgs as OrgRow[]).map(toOrg);
  const ims = (lists.ims as ImRow[]).map(toIm);
  const orgById = new Map(orgs.map((o) => [o.id, o]));
  const imById = new Map(ims.map((i) => [i.id, i]));
  const events = (lists.events as EventRow[]).flatMap((r) => toEvent(r, orgById, imById) ?? []);

  return { orgs, ims, events };
}

async function readLists(db: SupabaseClient) {
  const [orgs, ims, events] = await Promise.all([
    db
      .from("orgs")
      .select("id, slug, name, type, category, description, meets, member_count, instagram, org_officers (name, title, email, sort_order)")
      .eq("status", "active")
      .order("name"),
    db.from("ims").select("*").order("name"),
    db.from("events").select("*").order("starts_at"),
  ]);

  return { orgs: orgs.data, ims: ims.data, events: events.data, error: orgs.error ?? ims.error ?? events.error };
}

export const getOrg = async (slug: string) => (await getCatalog()).orgs.find((o) => o.slug === slug);
export const getIm = async (slug: string) => (await getCatalog()).ims.find((i) => i.slug === slug);
export const getEvent = async (id: string) => (await getCatalog()).events.find((e) => e.id === id);
