"use client";

// The app's navigation: the phone bottom tab bar and the desktop sidebar links.
// It runs in the browser ("use client") because it reads the current URL to
// highlight the page you're on.
// Option D look: ink background, uppercase Chakra Petch labels,
// active = white label + gold bar; inactive = soft gray.

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  CalendarBlank,
  Compass,
  House,
  ShieldCheck,
  User,
  type Icon,
} from "@phosphor-icons/react";

type NavItem = {
  href: string;
  label: string;
  icon: Icon;
  onPhone: boolean; // phone tab bar has 4 tabs (DESIGN.md §5)
};

const NAV_ITEMS: NavItem[] = [
  { href: "/feed", label: "Feed", icon: House, onPhone: true },
  { href: "/explore", label: "Explore", icon: Compass, onPhone: true },
  { href: "/calendar", label: "Calendar", icon: CalendarBlank, onPhone: true },
  { href: "/alerts", label: "Alerts", icon: Bell, onPhone: false },
  { href: "/me", label: "Me", icon: User, onPhone: true },
  // Director only. Shown here because the sample viewer can preview every role.
  { href: "/admin", label: "Admin", icon: ShieldCheck, onPhone: false },
];

// Which tab a page belongs to, e.g. a club page lives under Explore.
function isActive(href: string, pathname: string | null) {
  if (!pathname) return false;
  if (href === "/feed") return pathname.startsWith("/feed") || pathname.startsWith("/events");
  if (href === "/explore")
    return pathname.startsWith("/explore") || pathname.startsWith("/clubs") || pathname.startsWith("/ims");
  return pathname.startsWith(href);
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
              className={`relative flex h-12 items-center gap-3 px-4 font-display text-[15px] font-bold uppercase ${
                active ? "text-paper" : "text-soft hover:text-paper"
              }`}
            >
              {active && <span aria-hidden className="absolute inset-y-2 left-0 w-1 bg-augie-gold" />}
              <Icon size={22} weight="regular" aria-hidden />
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
      {NAV_ITEMS.filter((item) => item.onPhone).map(({ href, label }) => {
        const active = isActive(href, pathname);
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex h-14 items-center justify-center border-t-4 font-display text-[15px] font-bold uppercase ${
                active ? "border-augie-gold text-paper" : "border-transparent text-soft"
              }`}
            >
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
