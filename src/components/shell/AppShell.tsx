// The frame around every page:
// - Desktop (wide screens): left sidebar with logo, app name and links.
// - Phone (narrow screens): bottom tab bar.
// Sidebar and tab bar sit on a `mist` background; no borders (DESIGN.md §5).

import { Suspense } from "react";
import { Logo } from "./Logo";
import {
  CurrentSidebarLinks,
  CurrentTabBarLinks,
  SidebarLinks,
  TabBarLinks,
} from "./AppNav";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-1">
      {/* Desktop sidebar (hidden on phones) */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col gap-8 bg-mist px-4 py-8 lg:flex">
        <div className="flex items-center gap-3 px-3">
          <Logo />
          <span className="font-display text-title font-bold">Augie Events</span>
        </div>
        <nav aria-label="Main">
          {/* Suspense: while the current page isn't known yet, show the links
              with nothing highlighted (needed for pages like /posts/[id]). */}
          <Suspense fallback={<SidebarLinks pathname={null} />}>
            <CurrentSidebarLinks />
          </Suspense>
        </nav>
      </aside>

      {/* Page content. Bottom padding keeps it clear of the phone tab bar. */}
      <div className="flex-1 pb-20 lg:pb-0 lg:pl-60">{children}</div>

      {/* Phone bottom tab bar (hidden on desktop) */}
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 bg-mist pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <Suspense fallback={<TabBarLinks pathname={null} />}>
          <CurrentTabBarLinks />
        </Suspense>
      </nav>
    </div>
  );
}
