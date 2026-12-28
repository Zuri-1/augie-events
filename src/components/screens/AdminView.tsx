"use client";

// Admin: People and Reports tabs, saved to the database.
// - People (Director): give an Exec or IM Staff posting access, or take it away.
// - Reports (IM Staff and Director): remove a reported post or dismiss the report.

import { useState } from "react";
import Link from "next/link";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { HeaderTabs } from "@/components/ui/Tabs";
import { HoldToConfirm, SlideAway } from "@/components/ui/HoldToConfirm";
import { Body, SectionLabel } from "@/components/ui/blocks";
import { useCatalog } from "@/components/data/CatalogProvider";
import { addPoster, dismissReport, removePoster, removeWaiting, useAdminLists } from "@/lib/admin";
import { deletePost } from "@/lib/posts";
import { refreshCatalog } from "@/lib/actions";
import { reloadMe, useMe } from "@/lib/me";
import type { Role, WaitingExec } from "@/lib/data";

const TABS = ["People", "Reports"] as const;
type Tab = (typeof TABS)[number];

const INPUT = "h-[46px] w-full bg-mist px-3 text-body text-ink outline-none focus:ring-2 focus:ring-augie-navy";

const waitingKey = (w: WaitingExec) => `${w.orgId} ${w.email}`;

/** Director's form: email + role (+ club for an Exec). */
function AddPerson({ onAdded }: { onAdded: () => void }) {
  const clubs = useCatalog().orgs.filter((o) => o.type === "club");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("Exec");
  const [club, setClub] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const clubId = club || clubs[0]?.id || "";

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim().toLowerCase().endsWith("@augustana.edu")) return setNote("Use their @augustana.edu email.");
    if (role === "Exec" && !clubId) return setNote("Add the club first, then its Execs.");
    setBusy(true);
    const { problem, waiting } = await addPoster(email, role, role === "Exec" ? clubId : undefined);
    setBusy(false);
    setNote(
      problem ||
        (waiting
          ? `Added ${email.trim()}. They can post once they sign in.`
          : `Added ${email.trim()} as ${role}.`),
    );
    if (!problem) {
      setEmail("");
      onAdded();
    }
  }

  return (
    <form onSubmit={add} className="mt-3.5 flex flex-col gap-2.5 bg-mist p-4 lg:p-5">
      <SectionLabel>Add Exec or IM Staff</SectionLabel>
      <label htmlFor="add-email" className="sr-only">
        Their Augustana email
      </label>
      <input
        id="add-email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="name@augustana.edu"
        className={INPUT.replace("bg-mist", "bg-paper")}
      />
      <div className="flex gap-2.5">
        <label htmlFor="add-role" className="sr-only">
          Role
        </label>
        <select id="add-role" value={role} onChange={(e) => setRole(e.target.value as Role)} className={INPUT.replace("bg-mist", "bg-paper")}>
          <option>Exec</option>
          <option>IM Staff</option>
          <option>Director</option>
        </select>
        {role === "Exec" && (
          <>
            <label htmlFor="add-club" className="sr-only">
              Club
            </label>
            <select id="add-club" value={clubId} onChange={(e) => setClub(e.target.value)} className={INPUT.replace("bg-mist", "bg-paper")}>
              {clubs.length === 0 && <option value="">No clubs yet</option>}
              {clubs.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </>
        )}
      </div>
      <button
        type="submit"
        disabled={busy}
        className="flex items-center justify-center bg-ink py-3 text-[15px] font-semibold text-paper disabled:opacity-60"
      >
        {busy ? "Adding" : "Add"}
      </button>
      {role !== "Exec" && <p className="text-meta text-slate">They need to have signed in once first.</p>}
      {note && (
        <p role="status" className="text-meta font-semibold text-augie-navy">
          {note}
        </p>
      )}
    </form>
  );
}

export function AdminView() {
  const me = useMe();
  const [tab, setTab] = useState<Tab>("People");
  const { lists, reload } = useAdminLists();
  const [gone, setGone] = useState<string[]>([]); // rows that slid away
  const [leaving, setLeaving] = useState<string[]>([]); // rows sliding away
  const [error, setError] = useState("");
  const people = (lists?.people ?? []).filter((p) => !gone.includes(p.id));
  const waiting = (lists?.waiting ?? []).filter((w) => !gone.includes(waitingKey(w)));
  const reports = (lists?.reports ?? []).filter((r) => !gone.includes(r.id));
  const isDirector = me.role === "director";

  // Run a database change; the row slides away only if it worked.
  async function act(rowId: string, change: () => Promise<string>, after?: () => Promise<void>) {
    const problem = await change();
    if (problem) return setError(problem);
    setError("");
    setLeaving((l) => [...l, rowId]);
    await after?.();
  }

  if (me.role !== "director" && me.role !== "im_staff") {
    return (
      <>
        <ScreenHeader title="Admin" backHref="/me" />
        <Body className="gap-4">
          <p className="text-body text-slate">Admin is for the Director and IM Staff.</p>
          {!me.signedIn && (
            <Link href="/" className="self-start bg-ink px-6 py-3 text-[15px] font-semibold text-paper">
              Sign in
            </Link>
          )}
        </Body>
      </>
    );
  }

  return (
    <>
      <ScreenHeader title="Admin" backHref="/me">
        <HeaderTabs label="Admin sections" tabs={TABS} active={tab} onSelect={setTab} />
      </ScreenHeader>
      <Body className="gap-1 lg:*:max-w-3xl">
        {reports.length > 0 && tab === "People" && (
          <div className="flex items-center gap-2.5 bg-alert-tint px-3.5 py-3 text-sm font-semibold text-alert">
            <span className="grow">
              {reports.length === 1 ? "1 post is" : `${reports.length} posts are`} reported
            </span>
            <button type="button" onClick={() => setTab("Reports")} className="underline">
              Review
            </button>
          </div>
        )}
        {error && (
          <p role="alert" className="bg-alert-tint px-3.5 py-3 text-sm font-semibold text-alert">
            {error}
          </p>
        )}

        {tab === "People" && (
          <>
            <SectionLabel className="mt-3">Who can post ({people.length})</SectionLabel>
            {lists && people.length === 0 && <p className="py-3 text-slate">Nobody has been added yet.</p>}
            {people.map((p) => (
              <SlideAway key={p.id} leaving={leaving.includes(p.id)} onGone={() => setGone((g) => [...g, p.id])}>
                <div className="flex items-center gap-3 py-2.5">
                  <div className="flex size-10 shrink-0 items-center justify-center bg-ink font-display font-bold text-augie-gold">
                    {p.initials}
                  </div>
                  <div className="grow">
                    <div className="text-[15px] font-semibold">{p.name}</div>
                    <div className="text-meta text-slate">{p.org}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-display text-label font-bold text-augie-navy uppercase">{p.role}</div>
                    {isDirector && p.id !== me.userId && (
                      <HoldToConfirm
                        label="Remove"
                        className="-mr-2 text-meta"
                        onConfirm={() => act(p.id, () => removePoster(p.id))}
                      />
                    )}
                  </div>
                </div>
              </SlideAway>
            ))}
            {waiting.length > 0 && <SectionLabel className="mt-5">Waiting to sign in ({waiting.length})</SectionLabel>}
            {waiting.map((w) => {
              const key = waitingKey(w);
              return (
                <SlideAway key={key} leaving={leaving.includes(key)} onGone={() => setGone((g) => [...g, key])}>
                  <div className="flex items-center gap-3 py-2.5">
                    <div className="min-w-0 grow">
                      <div className="truncate text-[15px] font-semibold">{w.email}</div>
                      <div className="text-meta text-slate">{w.org}</div>
                    </div>
                    {isDirector && (
                      <HoldToConfirm
                        label="Remove"
                        className="-mr-2 text-meta"
                        onConfirm={() => act(key, () => removeWaiting(w))}
                      />
                    )}
                  </div>
                </SlideAway>
              );
            })}
            {isDirector && people.length + waiting.length > 1 && (
              <p className="text-meta text-slate">Press and hold Remove to take someone off.</p>
            )}
            {isDirector ? (
              <AddPerson
                onAdded={() => {
                  reload();
                  reloadMe();
                }}
              />
            ) : (
              <p className="mt-3 text-meta text-slate">Only the Director can add or remove people.</p>
            )}
          </>
        )}

        {tab === "Reports" && (
          <>
            <SectionLabel className="mt-1">Open reports ({reports.length})</SectionLabel>
            {reports.length === 0 && <p className="py-3 text-slate">No open reports.</p>}
            {reports.map((r) => (
              <SlideAway key={r.id} leaving={leaving.includes(r.id)} onGone={() => setGone((g) => [...g, r.id])}>
                <div className="flex flex-col gap-1 py-3">
                  <div className="font-display text-event font-bold">{r.post}</div>
                  <div className="text-sm text-slate">
                    {r.reason}, from {r.from}
                  </div>
                  <div className="mt-1 flex items-center gap-5 text-sm font-semibold">
                    <HoldToConfirm
                      label="Remove post"
                      className="-ml-2"
                      onConfirm={() => act(r.id, () => deletePost(r.eventId), refreshCatalog)}
                    />
                    <button type="button" onClick={() => act(r.id, () => dismissReport(r.id))} className="py-1 text-augie-navy">
                      Dismiss
                    </button>
                  </div>
                </div>
              </SlideAway>
            ))}
          </>
        )}
      </Body>
    </>
  );
}
