// The frame around every page:
// - Desktop (wide screens): ink left sidebar with logo, app name and links.
// - Phone (narrow screens): ink bottom tab bar. Detail screens (an event,
//   New post, Admin) hide it with phoneTabs={false} and use a back arrow.
// On laptops each page uses the full width and lines up on a 1200px column
// (WIDE in components/ui/blocks.tsx).

import { Suspense } from "react";
import Link from "next/link";
import { Logo } from "./Logo";
import { NamePrompt } from "./NamePrompt";
import { SignInPrompt } from "./SignInPrompt";
import {
  CurrentSidebarLinks,
  CurrentTabBarLinks,
  SidebarLinks,
  TabBarLinks,
} from "./AppNav";

export function AppShell({
  children,
  phoneTabs = true,
}: {
  children: React.ReactNode;
  phoneTabs?: boolean;
}) {
  return (
    <div className="flex min-h-full flex-1">
      <NamePrompt />
      <SignInPrompt aboveTabs={phoneTabs} />
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col gap-10 bg-ink px-4 py-8 lg:flex">
        <Link href="/feed" className="flex items-center gap-3 px-4 text-paper">
          <Logo width={36} priority />
          <span className="font-display text-[22px] leading-6 font-bold uppercase">
            Augie
            <br />
            <span className="text-augie-gold">Events</span>
          </span>
        </Link>
        <nav aria-label="Main">
          {/* Suspense: while the current page isn't known yet, show the links
              with nothing highlighted (needed with cacheComponents). */}
          <Suspense fallback={<SidebarLinks pathname={null} />}>
            <CurrentSidebarLinks />
          </Suspense>
        </nav>
      </aside>

      {/* Bottom padding keeps content clear of the phone tab bar. */}
      <div className={`flex-1 lg:pb-0 lg:pl-60 ${phoneTabs ? "pb-20" : ""}`}>
        <div className="flex min-h-full flex-col">{children}</div>
      </div>

      {phoneTabs && (
        <nav
          aria-label="Main"
          className="fixed inset-x-0 bottom-0 z-10 bg-ink pb-[env(safe-area-inset-bottom)] lg:hidden"
        >
          <Suspense fallback={<TabBarLinks pathname={null} />}>
            <CurrentTabBarLinks />
          </Suspense>
        </nav>
      )}
    </div>
  );
}
