// The Admin screen's lists (who can post, open reports) and its actions.
// Row Level Security decides who may do each one: only the Director changes
// roles and Execs; IM Staff and the Director handle reports.

import { useEffect, useState } from "react";
import { browserClient } from "./supabase/browser";
import type { Poster, Report, Role, WaitingExec } from "./data";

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

type InviteRow = { org_id: string; email: string; orgs: { name: string } | null };

type ReportRow = {
  id: string;
  event_id: string;
  reason: string;
  events: { title: string } | null;
  reporter: { full_name: string | null } | null;
};

type AdminLists = { people: Poster[]; waiting: WaitingExec[]; reports: Report[] };

export async function loadAdminLists(): Promise<AdminLists> {
  const db = browserClient();
  if (!db) return { people: [], waiting: [], reports: [] };
  const [people, waiting, reports] = await Promise.all([
    db
      .from("profiles")
      .select("id, full_name, email, role, org_execs (orgs (name))")
      .neq("role", "student")
      .order("full_name"),
    db.from("exec_invites").select("org_id, email, orgs (name)").order("email"),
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
    waiting: ((waiting.data ?? []) as unknown as InviteRow[]).map((w) => ({
      email: w.email,
      orgId: w.org_id,
      org: w.orgs?.name ?? "",
    })),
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
  const [lists, setLists] = useState<AdminLists | null>(null);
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
 * Give someone posting access. An Exec who hasn't signed in yet waits on the
 * list and gets access at their first sign-in. IM Staff and Directors must
 * have signed in once, so their profile exists.
 */
export async function addPoster(email: string, role: Role, orgId?: string): Promise<{ problem: string; waiting?: boolean }> {
  const db = browserClient();
  if (!db) return { problem: "Supabase isn't set up." };
  const address = email.trim().toLowerCase();
  if (role === "Exec") {
    const { data, error } = await db.rpc("add_club_exec", { target_org: orgId, officer_email: address });
    return { problem: error?.message ?? "", waiting: data === "waiting" };
  }
  const { data: person } = await db.from("profiles").select("id").eq("email", address).maybeSingle();
  if (!person) return { problem: `${address} hasn't signed in yet. Ask them to sign in once, then add them.` };
  const { error } = await db.from("profiles").update({ role: ROLE_VALUE[role] }).eq("id", person.id);
  return { problem: error?.message ?? "" };
}

/** Take someone off the waiting list before they sign in. */
export async function removeWaiting(invite: WaitingExec): Promise<string> {
  const db = browserClient();
  if (!db) return "Supabase isn't set up.";
  const { error } = await db.from("exec_invites").delete().match({ org_id: invite.orgId, email: invite.email });
  return error?.message ?? "";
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
