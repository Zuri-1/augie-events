// Checks on the links and poster addresses that people type or upload. The
// database has the same rules (migration 12); these give a quick message in
// the form and keep anything odd off the page.

import type { OrgType } from "./data";
import { SUPABASE_URL } from "./supabase/env";

/** The link, tidied up, if it's a plain https:// address. Otherwise undefined. */
export function httpsLink(raw: string | null | undefined): string | undefined {
  try {
    const url = new URL((raw ?? "").trim());
    return url.protocol === "https:" && !url.username && !url.password ? url.href : undefined;
  } catch {
    return undefined; // not a web address
  }
}

/** Looks at the real site name, so example.com/imleagues doesn't count. */
export function isImleagues(link: string) {
  const { hostname } = new URL(link);
  return hostname === "imleagues.com" || hostname.endsWith(".imleagues.com");
}

/** An IM's own IMLeagues page, only if it really is on IMLeagues. */
export function imleaguesLink(raw: string | null | undefined) {
  const link = httpsLink(raw);
  return link && isImleagues(link) ? link : undefined;
}

/** The words on the sign-up button. Nobody types these. */
export function signupLabel(orgType: OrgType, link: string | undefined) {
  if (orgType === "club") return "RSVP";
  return link && isImleagues(link) ? "Sign up on IMLeagues" : "Sign up";
}

const POSTERS = `${SUPABASE_URL.replace(/\/+$/, "")}/storage/v1/object/public/posters/`;

/** A poster's file name in our own storage, or undefined for any other address. */
export function posterFile(raw: string | null | undefined): string | undefined {
  const link = httpsLink(raw);
  return SUPABASE_URL && link?.startsWith(POSTERS) ? link.slice(POSTERS.length) : undefined;
}
