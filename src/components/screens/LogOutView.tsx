"use client";

// Log out: says whether logging out worked. The Log out links start it
// (signOut in lib/me.ts) and open this page.

import Image from "next/image";
import Link from "next/link";
import { signOut, useMe } from "@/lib/me";

const GOLD_BUTTON = "flex items-center justify-center bg-augie-gold py-[15px] text-base font-semibold text-ink";
const PLAIN_LINK = "flex items-center justify-center py-3 text-base font-semibold text-paper underline underline-offset-4";

export function LogOutView() {
  const me = useMe();
  const title = me.loggingOut ? "Logging out" : me.signedIn ? "You're still logged in" : "You're logged out";

  return (
    <main className="flex min-h-dvh flex-1 flex-col bg-ink px-6 pt-14 pb-[34px] text-paper lg:justify-center lg:px-20 lg:py-16">
      <Image src="/brand/seal-gold.png" alt="Augustana College seal" width={64} height={64} priority />

      <div className="mt-auto flex w-full max-w-md flex-col lg:mt-12">
        <h1 role="status" className="font-display text-[44px] leading-[44px] font-bold uppercase lg:text-[64px] lg:leading-[62px]">
          {title}
        </h1>
        {!me.loggingOut && (
          <>
            <p className="mt-4 text-[17px] leading-[25px] text-mute">
              {me.signedIn
                ? `Signed in as ${me.email}.`
                : "On a shared computer, log out of your Google account too."}
            </p>
            <div className="mt-[26px] flex flex-col gap-2">
              {me.signedIn ? (
                <button type="button" onClick={signOut} className={GOLD_BUTTON}>
                  Log out
                </button>
              ) : (
                <Link href="/" className={GOLD_BUTTON}>
                  Sign in again
                </Link>
              )}
              {me.signedIn && (
                <Link href="/feed" className={PLAIN_LINK}>
                  Back to the feed
                </Link>
              )}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
