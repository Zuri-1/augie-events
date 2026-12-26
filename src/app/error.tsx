"use client";

// Shown when a page can't load, instead of a blank screen.
// Why it exists: one broken post or a short outage shouldn't leave a student
// stuck. It says so plainly and offers another try.

import { useEffect } from "react";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-dvh flex-col justify-end gap-3 bg-ink px-6 pt-10 pb-[calc(34px+env(safe-area-inset-bottom))] text-paper lg:justify-center lg:px-14">
      <h1 className="font-display text-[44px] leading-[44px] font-bold uppercase lg:text-[64px] lg:leading-[64px]">
        This page didn&apos;t load
      </h1>
      <p className="text-body text-mute">Something went wrong on our side. Try again in a minute.</p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-2 flex items-center justify-center bg-augie-gold py-[15px] text-base font-semibold text-ink lg:max-w-md"
      >
        Try again
      </button>
    </main>
  );
}
