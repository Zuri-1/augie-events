"use client";

// Explore: IMs / Clubs / Events tabs and a search box that filters as you type.

import { useState } from "react";
import Link from "next/link";
import { MagnifyingGlass } from "@phosphor-icons/react/ssr";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { HeaderTabs } from "@/components/ui/Tabs";
import { Body, EventRow, Mark, PosterBlock, SectionLabel, StatusDot, initials } from "@/components/ui/blocks";
import { dayKey, weekdayShort } from "@/lib/dates";
import { useCatalog } from "@/components/data/CatalogProvider";
import { useAllEvents } from "@/lib/local-posts";
import { useToday } from "@/lib/today";

const TABS = ["IMs", "Clubs", "Events"] as const;
type Tab = (typeof TABS)[number];

// "3v3 Basketball" → ["3v3", "Basketball"] for the two poster lines
const splitTitle = (name: string): [string, string] => {
  const [first, ...rest] = name.split(" ");
  return [first, rest.join(" ")];
};

const has = (text: string, q: string) => text.toLowerCase().includes(q.trim().toLowerCase());

export function ExploreView() {
  const [tab, setTab] = useState<Tab>("IMs");
  const [q, setQ] = useState("");

  const catalog = useCatalog();
  const ims = catalog.ims.filter((i) => has(i.name, q));
  const clubs = catalog.orgs.filter((o) => o.type === "club" && has(`${o.name} ${o.category}`, q));
  const today = useToday();
  const events = useAllEvents().filter((e) => today && dayKey(e.start) >= today && has(e.title, q));

  // Featured IM: the open one whose sign-ups close soonest.
  const featured = catalog.ims.filter((i) => i.status === "open" && i.signupBy).sort((a, b) =>
    a.signupBy!.localeCompare(b.signupBy!),
  )[0];

  return (
    <>
      <ScreenHeader title="Explore">
        <HeaderTabs label="What to explore" tabs={TABS} active={tab} onSelect={setTab} />
      </ScreenHeader>

      <Body className="gap-1.5">
        <label htmlFor="q" className="sr-only">
          Search
        </label>
        <div className="flex h-[46px] items-center gap-2.5 bg-mist px-3.5 text-slate lg:mb-6 lg:h-14 lg:max-w-xl">
          <MagnifyingGlass size={20} aria-hidden />
          <input
            id="q"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search IMs, clubs, events"
            className="grow bg-transparent text-body text-ink outline-none placeholder:text-slate"
          />
        </div>

        {tab === "IMs" && (
          <div className="flex flex-col gap-1.5 lg:grid lg:grid-cols-2 lg:items-start lg:gap-12">
            {featured && !q && (
              <Link href={`/ims/${featured.slug}`} className="mt-2.5 lg:sticky lg:top-10 lg:mt-0" aria-label={featured.name}>
                <PosterBlock
                  event={{ start: featured.signupBy!, posterTitle: splitTitle(featured.name) }}
                  tag={`Sign-ups close ${weekdayShort(featured.signupBy!)}`}
                  kicker="Intramurals"
                  meta={`Starts ${featured.season.split(" - ")[0]}, teams of ${featured.teams.replace(" players", "").replace(" to ", "-")}`}
                />
              </Link>
            )}
            <div className="flex flex-col">
              <SectionLabel className="mt-3.5 lg:mt-0">All IMs</SectionLabel>
              {ims.map((im) => (
                <Link key={im.slug} href={`/ims/${im.slug}`} className="flex items-center gap-3.5 py-3 text-ink hover:bg-mist lg:-mx-3 lg:px-3">
                  <Mark>{im.mark}</Mark>
                  <div className="grow">
                    <div className="font-display text-[19px] font-bold">{im.name}</div>
                    <div className="text-meta text-slate">{im.statusNote}</div>
                  </div>
                  <StatusDot status={im.status} />
                </Link>
              ))}
            </div>
          </div>
        )}

        {tab === "Clubs" && (
          <>
            <SectionLabel className="mt-3.5 lg:mt-0">All clubs</SectionLabel>
            <div className="flex flex-col lg:grid lg:grid-cols-2 lg:gap-x-12">
              {clubs.map((c) => (
                <Link key={c.slug} href={`/clubs/${c.slug}`} className="flex items-center gap-3.5 py-3 text-ink hover:bg-mist lg:-mx-3 lg:px-3">
                  <Mark>{initials(c.name)}</Mark>
                  <div className="grow">
                    <div className="font-display text-[19px] font-bold">{c.name}</div>
                    <div className="text-meta text-slate">
                      {c.category}, {c.members} members
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}

        {tab === "Events" && (
          <>
            <SectionLabel className="mt-3.5 lg:mt-0">Coming up</SectionLabel>
            <div className="flex flex-col lg:grid lg:grid-cols-2 lg:gap-x-12">
              {events.map((e) => (
                <EventRow key={e.id} event={e} />
              ))}
            </div>
          </>
        )}

        {((tab === "IMs" && ims.length === 0) ||
          (tab === "Clubs" && clubs.length === 0) ||
          (tab === "Events" && events.length === 0)) && (
          <p className="py-8 text-center text-slate">
            {q.trim() ? (
              <>No matches for &ldquo;{q}&rdquo;</>
            ) : (
              { IMs: "No IMs listed yet.", Clubs: "No clubs listed yet.", Events: "Nothing coming up yet." }[tab]
            )}
          </p>
        )}
      </Body>
    </>
  );
}
