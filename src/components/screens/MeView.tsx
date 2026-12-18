"use client";

// Me screen content. Client-side for the Saved / Upcoming / Following tabs.

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { GearSix } from "@phosphor-icons/react/ssr";
import { HeaderIconButton } from "@/components/ui/ScreenHeader";
import { HeaderTabs } from "@/components/ui/Tabs";
import { WIDE, Body, EventRow, Mark } from "@/components/ui/blocks";
import { ME, SAMPLE_TODAY, eventsByDate, getEvent, getOrg } from "@/lib/sample-data";

const TABS = ["Saved", "Upcoming", "Following"] as const;
type Tab = (typeof TABS)[number];

export function MeView() {
  const [tab, setTab] = useState<Tab>("Saved");

  const saved = ME.saved.map(getEvent).filter((e) => e !== undefined);
  const upcoming = eventsByDate().filter(
    (e) => e.start.slice(0, 10) >= SAMPLE_TODAY && (ME.addedToCalendar.includes(e.id) || ME.saved.includes(e.id)),
  );
  const following = ME.following.map(getOrg).filter((o) => o !== undefined);

  return (
    <>
      {/* Header: the campus photo under an ink scrim (the only gradient allowed). */}
      <header className="relative shrink-0 overflow-hidden px-5 pt-[34px] pb-3.5 text-paper lg:px-10 lg:pt-20 lg:pb-0">
        <Image src="/brand/campus.jpg" alt="" fill sizes="(min-width: 1024px) 768px, 100vw" className="object-cover object-[center_40%]" priority />
        <div aria-hidden className="absolute inset-0 bg-linear-to-b from-ink/80 to-ink/95 lg:from-ink/55" />
        <div className={`${WIDE} relative flex flex-col gap-3 lg:gap-5`}>
        <div className="relative flex items-center gap-2.5">
          <h1 className="grow font-display text-title font-bold uppercase lg:text-[56px] lg:leading-[56px]">{ME.name}</h1>
          <HeaderIconButton label="Settings">
            <GearSix size={22} aria-hidden />
          </HeaderIconButton>
        </div>
        <p className="relative -mt-1.5 text-meta text-soft lg:-mt-3 lg:text-base">
          Class of {ME.classYear} · following {ME.following.length} clubs and IMs
        </p>
        <div className="relative">
          <HeaderTabs label="Your lists" tabs={TABS} active={tab} onSelect={setTab} />
        </div>
        </div>
      </header>

      <Body className="pt-2 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-16 lg:pt-0">
        <div className="flex flex-col">
        {tab === "Saved" && saved.map((e) => <EventRow key={e.id} event={e} />)}
        {tab === "Upcoming" && upcoming.map((e) => <EventRow key={e.id} event={e} />)}
        {tab === "Following" &&
          following.map((o) => (
            <Link
              key={o.slug}
              href={o.type === "im" ? "/explore" : `/clubs/${o.slug}`}
              className="flex items-center gap-3.5 py-3 text-ink"
            >
              <Mark>{o.name.split(" ").map((w) => w[0]).join("").slice(0, 3)}</Mark>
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
          <p className="text-sm text-soft">Ask the Director for Exec access to post events.</p>
          <a href="#" className="text-sm font-semibold text-augie-gold">
            Request access
          </a>
        </div>

        {/* Sample-only shortcuts so you can see the Exec and Director screens. */}
        <div className="mt-6 flex flex-col gap-1 text-sm">
          <p className="text-meta text-slate">Preview other roles (sample only)</p>
          <Link href="/post/new" className="py-1.5 font-semibold text-augie-navy">
            New post, as IM Staff
          </Link>
          <Link href="/admin" className="py-1.5 font-semibold text-augie-navy">
            Admin, as the Director
          </Link>
          <Link href="/welcome" className="py-1.5 font-semibold text-augie-navy">
            Welcome screen
          </Link>
        </div>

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
