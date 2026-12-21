// Posts made with the New post form, kept in this browser only (localStorage).
// Stand-in until Google sign-in exists: the database only takes posts from a
// signed-in Exec, IM Staff member or the Director, so for now nobody else
// can see these, and clearing the browser's site data removes them.

import { useSyncExternalStore } from "react";
import type { EventPost } from "./data";
import { useCatalog } from "@/components/data/CatalogProvider";

const KEY = "augie-events:local-posts";
const EMPTY: EventPost[] = [];
const listeners = new Set<() => void>();
let cache: EventPost[] | null = null;

function read(): EventPost[] {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? "[]") as EventPost[];
  } catch {
    cache = [];
  }
  return cache;
}

function write(next: EventPost[]) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage full (big posters). Keep it for this visit only.
  }
  listeners.forEach((l) => l());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  // Another tab posted something: pick it up here too.
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      onChange();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function addLocalPost(post: EventPost) {
  write([post, ...read()]);
}

export function removeLocalPost(id: string) {
  write(read().filter((p) => p.id !== id));
}

/** Posts made in this browser. Empty during the server render. */
export function useLocalPosts() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** Events from the database plus this browser's posts, soonest first. */
export function useAllEvents() {
  const { events } = useCatalog();
  const local = useLocalPosts();
  return [...events, ...local].sort((a, b) => a.start.localeCompare(b.start));
}

// The post just published, so the feed can scroll to it and say so once.
let justPosted: string | null = null;
export const markJustPosted = (id: string) => {
  justPosted = id;
};
export const getJustPosted = () => justPosted;
export const clearJustPosted = () => {
  justPosted = null;
};
