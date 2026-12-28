"use client";

// Me: Saved / Upcoming / Following tabs.

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { GearSix } from "@phosphor-icons/react/ssr";
import { Menu } from "@/components/ui/Menu";
import { HeaderTabs } from "@/components/ui/Tabs";
import { WIDE, Body, EventRow, Mark, initials } from "@/components/ui/blocks";
import { useCatalog } from "@/components/data/CatalogProvider";
import { isStaff, setOfficerEmails, signOut, useMe } from "@/lib/me";
import { dayKey } from "@/lib/dates";
import { useAllEvents } from "@/lib/local-posts";
import { useToday } from "@/lib/today";

const TABS = ["Saved", "Upcoming", "Following"] as const;
type Tab = (typeof TABS)[number];

const Empty = ({ children }: { children: React.ReactNode }) => <p className="py-6 text-slate">{children}</p>;

export function MeView() {
  const [tab, setTab] = useState<Tab>("Saved");

  const today = useToday();
  const all = useAllEvents();
  const me = useMe();
  const { orgs } = useCatalog();
  const saved = all.filter((e) => me.saved.includes(e.id));
  const upcoming = all.filter(
    (e) => today && dayKey(e.start) >= today && (me.addedToCalendar.includes(e.id) || me.saved.includes(e.id)),
  );
  const following = orgs.filter((o) => me.following.includes(o.slug));

  return (
    <>
      {/* Header: the campus photo under an ink scrim (the only gradient allowed). */}
      <header className="relative z-10 shrink-0 px-5 pt-[34px] pb-3.5 text-paper lg:px-10 lg:pt-20 lg:pb-0">
        <Image src="/brand/campus.jpg" alt="" fill sizes="(min-width: 1024px) 768px, 100vw" className="object-cover object-[center_40%]" priority />
        <div aria-hidden className="absolute inset-0 bg-linear-to-b from-ink/80 to-ink/95 lg:from-ink/55" />
        <div className={`${WIDE} relative flex flex-col gap-3 lg:gap-5`}>
        <div className="relative flex items-center gap-2.5">
          <h1 className="grow font-display text-title font-bold uppercase lg:text-[56px] lg:leading-[56px]">{me.name}</h1>
          <Menu
            label="Settings"
            icon={<GearSix size={22} aria-hidden />}
            items={[
              ...(isStaff(me) ? [{ label: "New post", href: "/post/new" }] : []),
              ...(me.role === "director" || me.role === "im_staff" ? [{ label: "Admin", href: "/admin" }] : []),
              me.signedIn
                ? { label: "Log out", href: "/", tone: "alert" as const, onSelect: signOut }
                : { label: "Sign in", href: "/" },
            ]}
          />
        </div>
        <p className="relative -mt-1.5 text-meta text-soft lg:-mt-3 lg:text-base">
          {me.following.length
            ? `Following ${me.following.length} ${me.following.length === 1 ? "club or IM" : "clubs and IMs"}`
            : "Not following any clubs or IMs yet"}
        </p>
        <div className="relative">
          <HeaderTabs label="Your lists" tabs={TABS} active={tab} onSelect={setTab} />
        </div>
        </div>
      </header>

      <Body className="pt-2 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-16 lg:pt-0">
        <div className="flex flex-col">
        {tab === "Saved" && saved.length === 0 && <Empty>Posts you save show up here.</Empty>}
        {tab === "Upcoming" && upcoming.length === 0 && <Empty>Events you save or add to your calendar show up here.</Empty>}
        {tab === "Following" && following.length === 0 && <Empty>Follow a club or IM from Explore.</Empty>}
        {tab === "Saved" && saved.map((e) => <EventRow key={e.id} event={e} />)}
        {tab === "Upcoming" && upcoming.map((e) => <EventRow key={e.id} event={e} />)}
        {tab === "Following" &&
          following.map((o) => (
            <Link
              key={o.slug}
              href={o.type === "im" ? "/explore" : `/clubs/${o.slug}`}
              className="flex items-center gap-3.5 py-3 text-ink"
            >
              <Mark>{initials(o.name)}</Mark>
              <div>
                <div className="font-display text-[19px] font-bold">{o.name}</div>
                <div className="text-meta text-slate">{o.category}</div>
              </div>
            </Link>
          ))}
        </div>

        <aside className="flex flex-col lg:sticky lg:top-10">
        <div className="-mx-5 mt-4 flex flex-col gap-1.5 bg-ink px-5 py-4 text-paper lg:mx-0 lg:mt-0 lg:p-6">
          <h2 className="font-display text-xl font-bold uppercase">Run a club or IM?</h2>
          <p className="text-sm text-soft">The Director gives Execs and IM Staff posting access. Ask them to add you.</p>
        </div>

        {me.execOf.length > 0 && (
          <label className="mt-5 flex items-start gap-3">
            <input
              type="checkbox"
              checked={me.officerEmails}
              onChange={(e) => setOfficerEmails(e.target.checked)}
              className="mt-1 size-5 shrink-0 accent-ink"
            />
            <span>
              <span className="block text-[15px] font-semibold">Officer emails</span>
              <span className="block text-meta text-slate">
                A reminder the day before your club&apos;s events, and a nudge when nothing is posted.
              </span>
            </span>
          </label>
        )}

        <div className="mt-auto flex items-center gap-3 pt-8">
          <Image src="/brand/seal-navy.png" alt="Augustana College seal" width={44} height={44} />
          <p className="text-label text-slate normal-case tracking-normal">
            A student project for Augustana College
            <br />
            Rock Island, Illinois
          </p>
        </div>
        </aside>
      </Body>
    </>
  );
}
