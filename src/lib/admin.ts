// The Admin screen's lists (who can post, open reports) and its actions.
// Row Level Security decides who may do each one: only the Director changes
// roles and Execs; IM Staff and the Director handle reports.

import { useEffect, useState } from "react";
import { browserClient } from "./supabase/browser";
import type { Poster, Report, Role } from "./data";

const ROLE_LABEL: Record<string, Role> = { exec: "Exec", im_staff: "IM Staff", director: "Director" };

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();

type PosterRow = {
  id: string;
  full_name: string | null;
  email: string;
  role: string;
  org_execs: { orgs: { name: string } | null }[];
};

type ReportRow = {
  id: string;
  event_id: string;
  reason: string;
  events: { title: string } | null;
  reporter: { full_name: string | null } | null;
};

export async function loadAdminLists(): Promise<{ people: Poster[]; reports: Report[] }> {
  const db = browserClient();
  if (!db) return { people: [], reports: [] };
  const [people, reports] = await Promise.all([
    db
      .from("profiles")
      .select("id, full_name, email, role, org_execs (orgs (name))")
      .neq("role", "student")
      .order("full_name"),
    db
      .from("reports")
      .select("id, event_id, reason, events (title), reporter:profiles (full_name)")
      .eq("status", "open")
      .order("created_at", { ascending: false }),
  ]);
  return {
    people: ((people.data ?? []) as unknown as PosterRow[]).map((p) => {
      const name = p.full_name ?? p.email;
      const clubs = p.org_execs.flatMap((x) => (x.orgs ? [x.orgs.name] : []));
      return {
        id: p.id,
        name,
        initials: initialsOf(name),
        org: p.role === "exec" ? clubs.join(", ") : "Rec Sports",
        role: ROLE_LABEL[p.role] ?? "Exec",
      };
    }),
    reports: ((reports.data ?? []) as unknown as ReportRow[]).map((r) => ({
      id: r.id,
      eventId: r.event_id,
      post: r.events?.title ?? "A removed post",
      reason: r.reason,
      from: r.reporter?.full_name ?? "A student",
    })),
  };
}

export function useAdminLists() {
  const [lists, setLists] = useState<{ people: Poster[]; reports: Report[] } | null>(null);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let live = true;
    loadAdminLists().then((l) => live && setLists(l));
    return () => {
      live = false;
    };
  }, [version]);
  return { lists, reload: () => setVersion((v) => v + 1) };
}

/* ---------- Actions. Each returns an error message, or "" when it worked. ---------- */

const ROLE_VALUE: Record<Role, string> = { Exec: "exec", "IM Staff": "im_staff", Director: "director" };

/**
 * Give someone posting access. They must have signed in once, so their
 * profile exists. An Exec is also linked to the club they run.
 */
export async function addPoster(email: string, role: Role, orgId?: string): Promise<string> {
  const db = browserClient();
  if (!db) return "Supabase isn't set up.";
  const address = email.trim().toLowerCase();
  const { data: person } = await db.from("profiles").select("id").eq("email", address).maybeSingle();
  if (!person) return `${address} hasn't signed in yet. Ask them to sign in once, then add them.`;
  const update = await db.from("profiles").update({ role: ROLE_VALUE[role] }).eq("id", person.id);
  if (update.error) return update.error.message;
  if (role === "Exec" && orgId) {
    // ignoreDuplicates: already linked is fine (needs only insert access).
    const link = await db
      .from("org_execs")
      .upsert({ org_id: orgId, user_id: person.id }, { onConflict: "org_id,user_id", ignoreDuplicates: true });
    if (link.error) return link.error.message;
  }
  return "";
}

/** Take away posting access: back to student, unlinked from every club. */
export async function removePoster(userId: string): Promise<string> {
  const db = browserClient();
  if (!db) return "Supabase isn't set up.";
  const unlink = await db.from("org_execs").delete().eq("user_id", userId);
  if (unlink.error) return unlink.error.message;
  const update = await db.from("profiles").update({ role: "student" }).eq("id", userId);
  return update.error?.message ?? "";
}

export async function dismissReport(id: string): Promise<string> {
  const db = browserClient();
  if (!db) return "Supabase isn't set up.";
  const { error } = await db.from("reports").update({ status: "dismissed" }).eq("id", id);
  return error?.message ?? "";
}

/** Delete the reported event (its reports go with it). */
export async function removeReportedPost(eventId: string): Promise<string> {
  const db = browserClient();
  if (!db) return "Supabase isn't set up.";
  const { error } = await db.from("events").delete().eq("id", eventId);
  return error?.message ?? "";
}
