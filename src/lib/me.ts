// The visitor's own likes, saves and follows.
// Signed in (once Google sign-in exists): read from and written to the
// likes / saves / follows tables. Row Level Security only lets each
// student touch their own rows.
// Signed out (everyone, for now): taps still work but only last until a
// refresh, same as before the database.

import { useSyncExternalStore } from "react";
import { browserClient } from "./supabase/browser";
import { PLACEHOLDER_NAME } from "./data";

export type Me = {
  signedIn: boolean;
  userId: string | null;
  name: string;
  liked: string[]; // event ids
  saved: string[]; // event ids
  following: string[]; // group slugs
  addedToCalendar: string[]; // event ids, this visit only (Google keeps the real calendar)
};

const SIGNED_OUT: Me = {
  signedIn: false,
  userId: null,
  name: PLACEHOLDER_NAME,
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
  const [profile, likes, saves, follows] = await Promise.all([
    db.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
    db.from("likes").select("event_id"),
    db.from("saves").select("event_id"),
    db.from("follows").select("org:orgs (slug)"),
  ]);
  set({
    signedIn: true,
    userId: user.id,
    name: profile.data?.full_name ?? user.email ?? PLACEHOLDER_NAME,
    liked: (likes.data ?? []).map((r) => r.event_id as string),
    saved: (saves.data ?? []).map((r) => r.event_id as string),
    following: (follows.data ?? []).flatMap((r) => {
      const org = r.org as unknown as { slug: string } | null;
      return org ? [org.slug] : [];
    }),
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
