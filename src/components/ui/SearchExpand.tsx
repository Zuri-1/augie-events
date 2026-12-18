"use client";

// Search expand: the magnifying glass in a header opens into a full search
// field right where it is, sliding open from the icon across the title row.
// Escape or the X closes it and clears the search.
// The header row it sits in must be `relative` (ScreenHeader's is).

import { useEffect, useRef, useState } from "react";
import { MagnifyingGlass, X } from "@phosphor-icons/react/ssr";

export function SearchExpand({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  // Put the cursor in the field once it's open.
  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  const close = () => {
    setOpen(false);
    onChange("");
  };

  return (
    <>
      <button
        type="button"
        aria-label="Search"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="flex size-11 shrink-0 items-center justify-center text-paper"
      >
        <MagnifyingGlass size={22} aria-hidden />
      </button>

      {/* The field. Hidden at the icon's edge when closed, wiped open from there. */}
      <div
        className="absolute inset-y-0 right-0 left-0 z-10 flex items-center gap-2 bg-ink transition-[clip-path] duration-300 ease-[cubic-bezier(0.2,0.9,0.3,1)]"
        style={{ clipPath: open ? "inset(0 0 0 0)" : "inset(0 0 0 100%)" }}
        inert={!open}
      >
        <div className="flex h-11 grow items-center gap-2.5 bg-paper/10 px-3 lg:h-14">
          <MagnifyingGlass size={20} aria-hidden className="shrink-0 text-soft" />
          <label htmlFor="feed-search" className="sr-only">
            {placeholder}
          </label>
          <input
            ref={input}
            id="feed-search"
            type="search"
            value={value}
            tabIndex={open ? 0 : -1}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && close()}
            placeholder={placeholder}
            className="w-full bg-transparent text-body text-paper outline-none placeholder:text-soft lg:text-lg"
          />
        </div>
        <button
          type="button"
          aria-label="Close search"
          tabIndex={open ? 0 : -1}
          onClick={close}
          className="flex size-11 shrink-0 items-center justify-center text-paper"
        >
          <X size={22} aria-hidden />
        </button>
      </div>
    </>
  );
}
