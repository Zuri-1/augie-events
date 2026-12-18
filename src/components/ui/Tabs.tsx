"use client";

// SegmentedTabs (DESIGN.md §7): uppercase text tabs, gold underline on ink.
// Not pill buttons. Used inside the ink header.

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
  return (
    <div role="tablist" aria-label={label} className="flex gap-[22px] font-display text-[15px] font-semibold uppercase lg:gap-9 lg:text-lg">
      {tabs.map((tab) => {
        const on = tab === active;
        return (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onSelect(tab)}
            className={`border-b-[3px] pb-1.5 uppercase lg:border-b-4 lg:pb-4 ${
              on ? "border-augie-gold text-paper" : "border-transparent text-soft hover:text-paper"
            }`}
          >
            {tab}
          </button>
        );
      })}
    </div>
  );
}
