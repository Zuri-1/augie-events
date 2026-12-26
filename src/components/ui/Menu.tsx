"use client";

// Origin-aware menu: a small dropdown that grows out of the button that
// opened it. It works out which corner of the button it's anchored to
// (top-right for a button on the right side of the screen, top-left on the
// left, and upward if there's no room below) and scales from that corner.
// Closes on Escape, a tap outside, or picking an item.

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { HEADER_ICON } from "./blocks";

export type MenuItem = { label: string; href: string; tone?: "alert"; onSelect?: () => void };

export function Menu({
  label,
  icon,
  items,
}: {
  label: string;
  icon: React.ReactNode;
  items: MenuItem[];
}) {
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState({ right: true, up: false });
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const firstItem = useRef<HTMLAnchorElement>(null);

  // Before showing, decide which corner to grow from.
  useLayoutEffect(() => {
    if (!open || !button.current) return;
    const r = button.current.getBoundingClientRect();
    setPlace({ right: r.left + r.width / 2 > window.innerWidth / 2, up: r.bottom + 220 > window.innerHeight });
    firstItem.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const origin = `${place.up ? "bottom" : "top"} ${place.right ? "right" : "left"}`;

  return (
    <div ref={wrap} className="relative">
      <button
        ref={button}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={HEADER_ICON}
      >
        {icon}
      </button>
      <div
        role="menu"
        aria-label={label}
        className={`absolute z-20 w-60 border-2 border-ink bg-paper py-2 text-ink transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.2,0.9,0.3,1)] ${
          place.right ? "right-0" : "left-0"
        } ${place.up ? "bottom-full mb-1" : "top-full mt-1"} ${open ? "visible" : "invisible"}`}
        style={{
          transformOrigin: origin,
          opacity: open ? 1 : 0,
          transform: open ? "scale(1)" : "scale(0.85)",
        }}
      >
        {items.map((item, i) => (
          <Link
            key={item.label}
            ref={i === 0 ? firstItem : undefined}
            role="menuitem"
            href={item.href}
            tabIndex={open ? 0 : -1}
            onClick={() => {
              setOpen(false);
              item.onSelect?.();
            }}
            className={`block px-4 py-3 text-[15px] font-semibold hover:bg-mist focus-visible:bg-mist ${
              item.tone === "alert" ? "text-alert" : ""
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
