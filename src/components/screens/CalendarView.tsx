"use client";

// Calendar screen content. Client-side so you can pick a day in the week
// strip, move between weeks, and see "+ Add" flip to "Added".

import { useState } from "react";
import Link from "next/link";
import { Funnel } from "@phosphor-icons/react/ssr";
import { HeaderIconButton, ScreenHeader } from "@/components/ui/ScreenHeader";
import { Body, SectionLabel } from "@/components/ui/blocks";
import { dateColumn, dayKey, dayLabel, monthName, timeLabel, weekOf } from "@/lib/dates";
import { googleCalendarUrl } from "@/lib/google-calendar";
import { ME, SAMPLE_TODAY, getOrg } from "@/lib/sample-data";
import { useAllEvents } from "@/lib/local-posts";

// Shift a "YYYY-MM-DD" by n days.
const shift = (iso: string, n: number) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
};

export function CalendarView() {
  const [selected, setSelected] = useState(SAMPLE_TODAY);
  const [mineOnly, setMineOnly] = useState(false);
  const [added, setAdded] = useState<string[]>(ME.addedToCalendar);

  const week = weekOf(selected);
  const everything = useAllEvents(); // sample events plus posts made in this browser
  const all = everything.filter(
    (e) => !mineOnly || added.includes(e.id) || ME.following.includes(e.orgSlug),
  );
  // Show the picked day and the rest of its week.
  const days = week.filter((d) => d >= selected);

  return (
    <>
      <ScreenHeader
        title={monthName(selected)}
        action={
          <HeaderIconButton
            label={mineOnly ? "Show all events" : "Show only mine and followed"}
            onClick={() => setMineOnly(!mineOnly)}
          >
            <Funnel size={22} weight={mineOnly ? "fill" : "regular"} aria-hidden />
          </HeaderIconButton>
        }
      >
        <div className="-mx-1 flex lg:hidden" role="group" aria-label="Pick a day">
          {week.map((d) => {
            const c = dateColumn(d);
            const on = d === selected;
            return (
              <button
                key={d}
                type="button"
                aria-pressed={on}
                aria-label={dayLabel(d)}
                onClick={() => setSelected(d)}
                className={`flex-1 py-1.5 text-center ${on ? "bg-augie-gold text-ink" : ""}`}
              >
                <div className={`text-label font-semibold ${on ? "" : "text-soft"}`}>{c.day[0]}</div>
                <div className="font-display text-xl font-bold">{c.num}</div>
              </button>
            );
          })}
        </div>
        {/* Laptop: week switcher in the header; the days are columns below. */}
        <div className="hidden items-center gap-6 pb-5 lg:flex">
          <span className="font-display text-lg font-semibold text-soft uppercase">
            Week of {dayLabel(week[0])}
          </span>
          <button type="button" onClick={() => setSelected(shift(week[0], -7))} className="text-sm font-semibold text-paper underline">
            Last week
          </button>
          <button type="button" onClick={() => setSelected(shift(week[0], 7))} className="text-sm font-semibold text-paper underline">
            Next week
          </button>
        </div>
      </ScreenHeader>

      <Body className="pt-3.5 lg:pt-0">
        {mineOnly && <p className="mb-2 text-meta text-slate">Showing only events you added or follow.</p>}

        {/* Laptop: the whole week as 7 columns */}
        <div className="hidden lg:grid lg:grid-cols-7 lg:gap-px lg:bg-mist">
          {week.map((d) => {
            const c = dateColumn(d);
            const isToday = d === SAMPLE_TODAY;
            const list = all.filter((e) => dayKey(e.start) === d);
            return (
              <section key={d} className="flex min-h-[420px] min-w-0 flex-col bg-paper">
                <div className={`px-3 py-3 font-display ${isToday ? "bg-augie-gold text-ink" : "bg-ink text-paper"}`}>
                  <div className={`text-label font-semibold ${isToday ? "" : "text-soft"}`}>{isToday ? "TODAY" : c.day}</div>
                  <div className="text-[32px] leading-9 font-bold">{c.num}</div>
                </div>
                <div className="flex flex-col gap-1 p-3">
                  {list.length === 0 && <p className="py-2 text-meta text-slate">Nothing posted</p>}
                  {list.map((e) => (
                    <div key={e.id} className="flex flex-col gap-0.5 py-2">
                      <span className="font-display text-sm font-bold">{timeLabel(e.start, true)}</span>
                      <Link href={`/events/${e.id}`} className="font-display text-base leading-5 font-bold text-ink hover:text-augie-navy">
                        {e.title}
                      </Link>
                      <span className="text-meta text-slate">{e.location}</span>
                      {added.includes(e.id) ? (
                        <span className="text-meta font-semibold text-status-open">Added</span>
                      ) : (
                        <a
                          href={googleCalendarUrl(e)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setAdded([...added, e.id])}
                          aria-label={`Add ${e.title} to Google Calendar`}
                          className="text-meta font-semibold text-augie-navy"
                        >
                          + Add
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        {/* Phone: the picked day and the rest of its week, as a list */}
        <div className="lg:hidden">
        {days.map((d) => {
          const list = all.filter((e) => dayKey(e.start) === d);
          return (
            <section key={d} className="mt-2.5 first:mt-0">
              <SectionLabel>
                {d === SAMPLE_TODAY && <span className="mr-2 text-ink">Today</span>}
                {dayLabel(d)}
              </SectionLabel>
              {list.length === 0 && <p className="py-2.5 text-meta text-slate">Nothing posted</p>}
              {list.map((e) => (
                <div key={e.id} className="flex items-start gap-3.5 py-2.5">
                  <div className="w-16 shrink-0 font-display text-base font-bold">{timeLabel(e.start, true)}</div>
                  <Link href={`/events/${e.id}`} className="grow text-ink">
                    <div className="font-display text-lg font-bold">{e.title}</div>
                    <div className="text-meta text-slate">
                      {e.location}, {getOrg(e.orgSlug)?.type === "im" ? "IM" : getOrg(e.orgSlug)?.name}
                    </div>
                  </Link>
                  {added.includes(e.id) ? (
                    <span className="text-meta font-semibold whitespace-nowrap text-status-open">Added</span>
                  ) : (
                    <a
                      href={googleCalendarUrl(e)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setAdded([...added, e.id])}
                      aria-label={`Add ${e.title} to Google Calendar`}
                      className="text-meta font-semibold whitespace-nowrap text-augie-navy"
                    >
                      + Add
                    </a>
                  )}
                </div>
              ))}
            </section>
          );
        })}

        </div>

        <div className="mt-4 flex justify-between text-sm font-semibold lg:hidden">
          <button type="button" onClick={() => setSelected(shift(week[0], -7))} className="py-2 text-augie-navy">
            Last week
          </button>
          <button type="button" onClick={() => setSelected(shift(week[0], 7))} className="py-2 text-augie-navy">
            Next week
          </button>
        </div>
      </Body>
    </>
  );
}
