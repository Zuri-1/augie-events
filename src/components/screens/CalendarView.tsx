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
import { ME, SAMPLE_TODAY, eventsByDate, getOrg } from "@/lib/sample-data";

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
  const all = eventsByDate().filter(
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
        <div className="-mx-1 flex" role="group" aria-label="Pick a day">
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
      </ScreenHeader>

      <Body className="pt-3.5">
        {mineOnly && <p className="mb-2 text-meta text-slate">Showing only events you added or follow.</p>}
        {days.map((d) => {
          const list = all.filter((e) => dayKey(e.start) === d);
          return (
            <section key={d} className="mt-2.5 first:mt-0">
              <SectionLabel>
                {d === SAMPLE_TODAY ? "Today · " : ""}
                {dayLabel(d)}
              </SectionLabel>
              {list.length === 0 && <p className="py-2.5 text-meta text-slate">Nothing posted</p>}
              {list.map((e) => (
                <div key={e.id} className="flex items-start gap-3.5 py-2.5">
                  <div className="w-16 shrink-0 font-display text-base font-bold">{timeLabel(e.start, true)}</div>
                  <Link href={`/events/${e.id}`} className="grow text-ink">
                    <div className="font-display text-lg font-bold">{e.title}</div>
                    <div className="text-meta text-slate">
                      {e.location} · {getOrg(e.orgSlug)?.type === "im" ? "IM" : getOrg(e.orgSlug)?.name}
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

        <div className="mt-4 flex justify-between text-sm font-semibold">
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
