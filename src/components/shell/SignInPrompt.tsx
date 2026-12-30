"use client";

// A bar at the bottom of the screen after someone signed out taps Like, Save
// or Follow. Those are kept per student, so without it the tap would do
// nothing and they wouldn't know why.

import Link from "next/link";
import { X } from "@phosphor-icons/react/ssr";
import { closeSignInPrompt, useMe } from "@/lib/me";

/** aboveTabs: leave room for the phone tab bar on screens that have one. */
export function SignInPrompt({ aboveTabs }: { aboveTabs: boolean }) {
  const me = useMe();
  return (
    // Always on the page so screen readers announce the message when it appears.
    <div
      role="status"
      className={`fixed inset-x-0 z-20 lg:bottom-0 lg:left-60 ${
        aboveTabs ? "bottom-[calc(56px+env(safe-area-inset-bottom))]" : "bottom-0"
      }`}
    >
      {me.askToSignIn && !me.signedIn && (
        <div className="flex items-center gap-3 bg-augie-gold py-2 pr-2 pl-5 text-ink lg:pl-10">
          <p className="grow text-[15px] font-semibold">Sign in to like, save and follow.</p>
          <Link href="/" onClick={closeSignInPrompt} className="bg-ink px-4 py-2.5 text-[15px] font-semibold text-paper">
            Sign in
          </Link>
          <button type="button" aria-label="Close" onClick={closeSignInPrompt} className="flex size-11 shrink-0 items-center justify-center">
            <X size={20} aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
