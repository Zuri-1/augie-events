"use client";

// SegmentedTabs (DESIGN.md §7): uppercase text tabs, gold underline on ink.
// Not pill buttons. Used inside the ink header.
// Tap glide: there is ONE gold underline, and it slides to the tab you tap
// instead of jumping.

import { useLayoutEffect, useRef, useState } from "react";

export function HeaderTabs<T extends string>({
  tabs,
  active,
  onSelect,
  label,
}: {
  tabs: readonly T[];
  active: T;
  onSelect: (tab: T) => void;
  label: string;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const [bar, setBar] = useState<{ left: number; width: number } | null>(null);

  // Measure the active tab and move the underline under it.
  useLayoutEffect(() => {
    const measure = () => {
      const el = refs.current[tabs.indexOf(active)];
      if (el) setBar({ left: el.offsetLeft, width: el.offsetWidth });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [active, tabs]);

  return (
    <div
      role="tablist"
      aria-label={label}
      className="relative flex gap-[22px] font-display text-[15px] font-semibold uppercase lg:gap-9 lg:text-lg"
    >
      {tabs.map((tab, i) => {
        const on = tab === active;
        return (
          <button
            key={tab}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onSelect(tab)}
            className={`pb-[9px] uppercase transition-colors lg:pb-5 ${on ? "text-paper" : "text-soft hover:text-paper"}`}
          >
            {tab}
          </button>
        );
      })}
      {bar && (
        <span
          aria-hidden
          className="absolute bottom-0 left-0 h-[3px] bg-augie-gold transition-[transform,width] duration-300 ease-[cubic-bezier(0.2,0.9,0.3,1)] lg:h-1"
          style={{ width: bar.width, transform: `translateX(${bar.left}px)` }}
        />
      )}
    </div>
  );
}
