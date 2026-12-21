"use client";

// Admin: People and Reports tabs. The lists come from the database and only
// show for a signed-in IM Staff member or Director. Removals only last until
// a refresh for now; saving them comes with sign-in.

import { useState } from "react";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { HeaderTabs } from "@/components/ui/Tabs";
import { HoldToConfirm, SlideAway } from "@/components/ui/HoldToConfirm";
import { Body, SectionLabel } from "@/components/ui/blocks";
import { useAdminLists } from "@/lib/admin";

const TABS = ["People", "Reports"] as const;
type Tab = (typeof TABS)[number];

export function AdminView() {
  const [tab, setTab] = useState<Tab>("People");
  const lists = useAdminLists();
  const [gone, setGone] = useState<string[]>([]); // rows removed this visit
  const people = (lists?.people ?? []).filter((p) => !gone.includes(p.id));
  const reports = (lists?.reports ?? []).filter((r) => !gone.includes(r.id));
  const [note, setNote] = useState("");
  const [leaving, setLeaving] = useState<string[]>([]); // rows sliding away

  return (
    <>
      <ScreenHeader title="Admin" backHref="/me">
        <HeaderTabs label="Admin sections" tabs={TABS} active={tab} onSelect={setTab} />
      </ScreenHeader>
      <Body className="gap-1 lg:*:max-w-3xl">
        {reports.length > 0 && tab === "People" && (
          <div className="flex items-center gap-2.5 bg-alert-tint px-3.5 py-3 text-sm font-semibold text-alert">
            <span className="grow">
              {reports.length === 1 ? "1 post was" : `${reports.length} posts were`} reported today
            </span>
            <button type="button" onClick={() => setTab("Reports")} className="underline">
              Review
            </button>
          </div>
        )}

        {tab === "People" && (
          <>
            <SectionLabel className="mt-3">Who can post ({people.length})</SectionLabel>
            {people.length === 0 && <p className="py-3 text-slate">Nobody has been added yet.</p>}
            {people.map((p) => (
              <SlideAway
                key={p.id}
                leaving={leaving.includes(p.id)}
                onGone={() => setGone((g) => [...g, p.id])}
              >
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
                  <HoldToConfirm
                    label="Remove"
                    className="-mr-2 text-meta"
                    onConfirm={() => setLeaving((l) => [...l, p.id])}
                  />
                </div>
              </div>
              </SlideAway>
            ))}
            {people.length > 0 && <p className="text-meta text-slate">Press and hold Remove to take someone off.</p>}
            <button
              type="button"
              onClick={() => setNote("Adding people needs sign-in, which isn't built yet.")}
              className="mt-3.5 flex items-center justify-center bg-ink py-3 text-[15px] font-semibold text-paper"
            >
              Add Exec or IM Staff
            </button>
            {note && (
              <p role="status" className="mt-2 text-meta text-slate">
                {note}
              </p>
            )}
          </>
        )}

        {tab === "Reports" && (
          <>
            <SectionLabel className="mt-1">Open reports ({reports.length})</SectionLabel>
            {reports.length === 0 && <p className="py-3 text-slate">No open reports.</p>}
            {reports.map((r) => (
              <SlideAway
                key={r.id}
                leaving={leaving.includes(r.id)}
                onGone={() => setGone((g) => [...g, r.id])}
              >
              <div className="flex flex-col gap-1 py-3">
                <div className="font-display text-event font-bold">{r.post}</div>
                <div className="text-sm text-slate">
                  {r.reason}, from {r.from.toLowerCase()}
                </div>
                <div className="mt-1 flex items-center gap-5 text-sm font-semibold">
                  <HoldToConfirm
                    label="Remove post"
                    className="-ml-2"
                    onConfirm={() => setLeaving((l) => [...l, r.id])}
                  />
                  <button
                    type="button"
                    onClick={() => setLeaving((l) => [...l, r.id])}
                    className="py-1 text-augie-navy"
                  >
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
