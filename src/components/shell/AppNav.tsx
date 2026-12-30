"use client";

// Phone tab bar and desktop sidebar links. Client-side because they read the
// current URL to highlight the page you're on.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isStaff, signOut, useMe, type Me } from "@/lib/me";
import {
  Bell,
  CalendarBlank,
  Compass,
  House,
  PlusSquare,
  ShieldCheck,
  SignOut,
  User,
  type Icon,
} from "@phosphor-icons/react";

type NavItem = {
  href: string;
  label: string;
  icon: Icon;
  onPhone: boolean; // phone tab bar has 4 tabs (DESIGN.md §5)
  show?: (me: Me) => boolean; // only for some roles
};

const NAV_ITEMS: NavItem[] = [
  { href: "/feed", label: "Feed", icon: House, onPhone: true },
  { href: "/explore", label: "Explore", icon: Compass, onPhone: true },
  { href: "/calendar", label: "Calendar", icon: CalendarBlank, onPhone: true },
  { href: "/alerts", label: "Alerts", icon: Bell, onPhone: false },
  { href: "/me", label: "Me", icon: User, onPhone: true },
  // Posters and admins only. The database enforces the same rules.
  { href: "/post/new", label: "New post", icon: PlusSquare, onPhone: false, show: isStaff },
  {
    href: "/admin",
    label: "Admin",
    icon: ShieldCheck,
    onPhone: false,
    show: (me) => me.role === "director" || me.role === "im_staff",
  },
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
  const me = useMe();
  return (
    <ul className="flex flex-col gap-1">
      {NAV_ITEMS.filter((item) => !item.show || item.show(me)).map(({ href, label, icon: Icon }) => {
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
      {/* Phones have this in the Me page's settings menu. */}
      {me.signedIn && (
        <li>
          <Link
            href="/logout"
            onClick={signOut}
            className="flex h-12 items-center gap-3 px-4 font-display text-[15px] font-bold text-soft uppercase hover:text-paper"
          >
            <SignOut size={22} weight="regular" aria-hidden />
            Log out
          </Link>
        </li>
      )}
    </ul>
  );
}

export function CurrentSidebarLinks() {
  return <SidebarLinks pathname={usePathname()} />;
}

/* ---------- Phone bottom tab bar links ---------- */

export function TabBarLinks({ pathname }: { pathname: string | null }) {
  const items = NAV_ITEMS.filter((item) => item.onPhone);
  const activeIndex = items.findIndex(({ href }) => isActive(href, pathname));
  return (
    <div className="relative">
      {/* Tap glide: one gold bar that slides to the tab you're on. */}
      {activeIndex >= 0 && (
        <span
          aria-hidden
          className="absolute top-0 left-0 h-1 w-1/4 bg-augie-gold transition-transform duration-300 ease-[cubic-bezier(0.2,0.9,0.3,1)]"
          style={{ transform: `translateX(${activeIndex * 100}%)` }}
        />
      )}
      <ul className="grid grid-cols-4">
        {items.map(({ href, label }, i) => {
          const active = i === activeIndex;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-14 items-center justify-center pt-1 font-display text-[15px] font-bold uppercase transition-colors ${
                  active ? "text-paper" : "text-soft"
                }`}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function CurrentTabBarLinks() {
  return <TabBarLinks pathname={usePathname()} />;
}
