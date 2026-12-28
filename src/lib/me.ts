// Who is signed in, what they're allowed to do, and their own likes, saves
// and follows.
// Signed in: read from and written to the likes / saves / follows tables.
// Row Level Security only lets each student touch their own rows.
// Signed out: taps still work but only last until a refresh.

import { useSyncExternalStore } from "react";
import { browserClient } from "./supabase/browser";
import { PLACEHOLDER_NAME, type Org } from "./data";

export type DbRole = "student" | "exec" | "im_staff" | "director";

export type Me = {
  signedIn: boolean;
  userId: string | null;
  name: string;
  email: string | null;
  needsName: boolean; // signed in but hasn't told us their first and last name yet
  role: DbRole;
  officerEmails: boolean; // reminders for club officers, on unless they turned them off
  execOf: string[]; // slugs of the clubs this person is an Exec of
  liked: string[]; // event ids
  saved: string[]; // event ids
  following: string[]; // group slugs
  addedToCalendar: string[]; // event ids, this visit only (Google keeps the real calendar)
};

const SIGNED_OUT: Me = {
  signedIn: false,
  userId: null,
  name: PLACEHOLDER_NAME,
  email: null,
  needsName: false,
  role: "student",
  officerEmails: true,
  execOf: [],
  liked: [],
  saved: [],
  following: [],
  addedToCalendar: [],
};

let me: Me = SIGNED_OUT;
let started = false;
const listeners = new Set<() => void>();

function set(next: Partial<Me>) {
  me = { ...me, ...next };
  listeners.forEach((l) => l());
}

async function load() {
  const db = browserClient();
  if (!db) return;
  const { data } = await db.auth.getUser();
  const user = data.user;
  if (!user) {
    set({ ...SIGNED_OUT, addedToCalendar: me.addedToCalendar });
    return;
  }
  const [profile, likes, saves, follows, execs] = await Promise.all([
    db.from("profiles").select("full_name, role").eq("id", user.id).maybeSingle(),
    db.from("likes").select("event_id"),
    db.from("saves").select("event_id"),
    db.from("follows").select("org:orgs (slug)"),
    db.from("org_execs").select("org:orgs (slug)").eq("user_id", user.id),
  ]);
  // Asked separately so a database without the name columns yet still works.
  const names = await db.from("profiles").select("first_name, last_name").eq("id", user.id).maybeSingle();
  const emails = await db.from("profiles").select("officer_emails").eq("id", user.id).maybeSingle();
  const slugs = (rows: { org: unknown }[] | null) =>
    (rows ?? []).flatMap((r) => {
      const org = r.org as { slug: string } | null;
      return org ? [org.slug] : [];
    });
  set({
    signedIn: true,
    userId: user.id,
    name: profile.data?.full_name || user.email?.split("@")[0] || PLACEHOLDER_NAME,
    email: user.email ?? null,
    needsName: !names.error && Boolean(names.data) && !(names.data?.first_name && names.data?.last_name),
    role: (profile.data?.role as DbRole | undefined) ?? "student",
    officerEmails: emails.data?.officer_emails ?? true,
    execOf: slugs(execs.data),
    liked: (likes.data ?? []).map((r) => r.event_id as string),
    saved: (saves.data ?? []).map((r) => r.event_id as string),
    following: slugs(follows.data),
  });
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  if (!started) {
    started = true;
    load();
    // Sign in / sign out in this or another tab: reload the lists.
    browserClient()?.auth.onAuthStateChange(() => {
      load();
    });
  }
  return () => listeners.delete(onChange);
}

export function useMe(): Me {
  return useSyncExternalStore(subscribe, () => me, () => SIGNED_OUT);
}

const toggled = (list: string[], id: string, on: boolean) =>
  on ? [...new Set([...list, id])] : list.filter((x) => x !== id);

// Posts made with New post live in this browser only, so they have no row
// in the database to like or save.
const inDatabase = (eventId: string) => !eventId.startsWith("local-");

/**
 * Flip a like, save or follow. The screen changes right away; if the
 * database says no, it flips back.
 */
async function flip(
  key: "liked" | "saved" | "following",
  value: string,
  on: boolean,
  write: () => PromiseLike<{ error: unknown }> | null,
) {
  set({ [key]: toggled(me[key], value, on) });
  if (!me.signedIn) return;
  const result = await write();
  if (result?.error) set({ [key]: toggled(me[key], value, !on) });
}

export function setLiked(eventId: string, on: boolean) {
  const db = browserClient();
  return flip("liked", eventId, on, () => {
    if (!db || !me.userId || !inDatabase(eventId)) return null;
    const row = { user_id: me.userId, event_id: eventId };
    return on ? db.from("likes").insert(row) : db.from("likes").delete().match(row);
  });
}

export function setSaved(eventId: string, on: boolean) {
  const db = browserClient();
  return flip("saved", eventId, on, () => {
    if (!db || !me.userId || !inDatabase(eventId)) return null;
    const row = { user_id: me.userId, event_id: eventId };
    return on ? db.from("saves").insert(row) : db.from("saves").delete().match(row);
  });
}

export function setFollowing(org: { id: string; slug: string }, on: boolean) {
  const db = browserClient();
  return flip("following", org.slug, on, () => {
    if (!db || !me.userId) return null;
    const row = { user_id: me.userId, org_id: org.id };
    return on ? db.from("follows").insert(row) : db.from("follows").delete().match(row);
  });
}

export function markAddedToCalendar(eventId: string) {
  set({ addedToCalendar: toggled(me.addedToCalendar, eventId, true) });
}

/** Can this person post and edit events for this group? (Same rule as the database.) */
export function canPostFor(me: Me, org: Pick<Org, "slug" | "type">) {
  if (me.role === "director") return true;
  if (me.role === "im_staff") return org.type === "im";
  if (me.role === "exec") return me.execOf.includes(org.slug);
  return false;
}

/** Can this person remove this group's events? IM Staff can remove any post. */
export const canRemoveFor = (me: Me, org: Pick<Org, "slug" | "type">) =>
  me.role === "im_staff" || canPostFor(me, org);

export const isStaff = (me: Me) => me.role !== "student";

export async function signOut() {
  await browserClient()?.auth.signOut();
  set({ ...SIGNED_OUT });
}

/** Reload after a change made elsewhere (e.g. the Director changed roles). */
export const reloadMe = () => load();

/** Save the first and last name asked for after a first sign-in. */
export async function saveName(first: string, last: string): Promise<string> {
  const db = browserClient();
  if (!db || !me.userId) return "You're not signed in.";
  const { error } = await db
    .from("profiles")
    .update({ first_name: first.trim(), last_name: last.trim() })
    .eq("id", me.userId);
  if (error) return error.message;
  set({ name: `${first.trim()} ${last.trim()}`, needsName: false });
  return "";
}

/** Turn the officer reminder emails on or off. Flips back if it couldn't save. */
export async function setOfficerEmails(on: boolean) {
  const db = browserClient();
  if (!db || !me.userId) return;
  set({ officerEmails: on });
  const { error } = await db.from("profiles").update({ officer_emails: on }).eq("id", me.userId);
  if (error) set({ officerEmails: !on });
}

/** The name from Google, if any, split for the name form. */
export function suggestedName(me: Me): [string, string] {
  if (!me.name || me.name === PLACEHOLDER_NAME || me.name === me.email?.split("@")[0]) return ["", ""];
  const [first, ...rest] = me.name.split(" ");
  return [first, rest.join(" ")];
}
