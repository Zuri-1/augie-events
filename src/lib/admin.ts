// Lists for the Director's Admin screen: who can post, and open reports.
// Row Level Security only returns these to a signed-in IM Staff member or
// Director, so for now (no sign-in yet) both lists come back empty.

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
      .select("id, reason, events (title), reporter:profiles (full_name)")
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
      post: r.events?.title ?? "A removed post",
      reason: r.reason,
      from: r.reporter?.full_name ?? "A student",
    })),
  };
}

export function useAdminLists() {
  const [lists, setLists] = useState<{ people: Poster[]; reports: Report[] } | null>(null);
  useEffect(() => {
    let live = true;
    loadAdminLists().then((l) => live && setLists(l));
    return () => {
      live = false;
    };
  }, []);
  return lists;
}
