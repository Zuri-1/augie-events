"use client";

// The app's navigation: the phone bottom tab bar and the desktop sidebar links.
// It runs in the browser ("use client") because it reads the current URL to
// highlight the page you're on.

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  CalendarBlank,
  Compass,
  House,
  User,
  type Icon,
} from "@phosphor-icons/react";

type NavItem = {
  href: string;
  label: string;
  icon: Icon;
  onPhone: boolean; // phone tab bar has 4 tabs; Alerts is desktop-only (DESIGN.md §5)
};

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Feed", icon: House, onPhone: true },
  { href: "/explore", label: "Explore", icon: Compass, onPhone: true },
  { href: "/calendar", label: "Calendar", icon: CalendarBlank, onPhone: true },
  { href: "/alerts", label: "Alerts", icon: Bell, onPhone: false },
  { href: "/me", label: "Me", icon: User, onPhone: true },
];

function isActive(href: string, pathname: string | null) {
  if (!pathname) return false;
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

/* ---------- Desktop sidebar links ---------- */

export function SidebarLinks({ pathname }: { pathname: string | null }) {
  return (
    <ul className="flex flex-col gap-1">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = isActive(href, pathname);
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={`relative flex h-12 items-center gap-3 px-3 text-body font-medium ${
                active ? "text-augie-navy" : "text-slate hover:text-ink"
              }`}
            >
              {/* Navy bar marks the active item */}
              {active && (
                <span aria-hidden className="absolute inset-y-2 left-0 w-1 bg-augie-navy" />
              )}
              <Icon size={24} weight="regular" aria-hidden />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function CurrentSidebarLinks() {
  return <SidebarLinks pathname={usePathname()} />;
}

/* ---------- Phone bottom tab bar links ---------- */

export function TabBarLinks({ pathname }: { pathname: string | null }) {
  return (
    <ul className="grid grid-cols-4">
      {NAV_ITEMS.filter((item) => item.onPhone).map(({ href, label, icon: Icon }) => {
        const active = isActive(href, pathname);
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={`relative flex h-16 flex-col items-center justify-center gap-1 text-meta font-medium ${
                active ? "text-augie-navy" : "text-slate"
              }`}
            >
              {/* Navy bar along the top marks the active tab */}
              {active && (
                <span aria-hidden className="absolute top-0 left-1/2 h-1 w-8 -translate-x-1/2 bg-augie-navy" />
              )}
              <Icon size={24} weight="regular" aria-hidden />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function CurrentTabBarLinks() {
  return <TabBarLinks pathname={usePathname()} />;
}
