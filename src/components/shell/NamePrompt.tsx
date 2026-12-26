"use client";

// Asks for a first and last name the first time someone signs in (an email
// link doesn't carry one), and for anyone signed in with no name saved yet.
// The name shows on posts ("Posted by"), on Me, and in the Director's Admin list.
// Covers the page until it's filled in, so every account has a real name.

import { useState } from "react";
import { saveName, suggestedName, useMe } from "@/lib/me";

const INPUT =
  "h-[50px] w-full bg-paper px-3 text-body text-ink outline-none focus:ring-2 focus:ring-augie-gold";

export function NamePrompt() {
  const me = useMe();
  if (!me.signedIn || !me.needsName) return null;
  return <NameForm initial={suggestedName(me)} email={me.email} />;
}

function NameForm({ initial, email }: { initial: [string, string]; email: string | null }) {
  const [first, setFirst] = useState(initial[0]);
  const [last, setLast] = useState(initial[1]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!first.trim() || !last.trim()) return setError("Add both your first and last name.");
    setBusy(true);
    const problem = await saveName(first, last);
    setBusy(false);
    if (problem) setError(`Couldn't save your name: ${problem}`);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="name-title"
      className="fixed inset-0 z-50 flex items-end bg-ink text-paper lg:items-center lg:justify-center"
    >
      <form onSubmit={save} className="flex w-full flex-col gap-3 px-6 pt-10 pb-[calc(34px+env(safe-area-inset-bottom))] lg:max-w-md lg:px-0">
        <p className="font-display text-meta font-semibold text-augie-gold uppercase">One last thing</p>
        <h1 id="name-title" className="font-display text-[44px] leading-[44px] font-bold uppercase">
          What&apos;s your name?
        </h1>
        <p className="text-[15px] text-mute">It shows on your posts and helps the Director add you as an Exec.</p>

        <div className="mt-3 flex flex-col gap-1.5">
          <label htmlFor="first" className="text-meta font-semibold text-soft">
            First name
          </label>
          <input id="first" autoComplete="given-name" value={first} onChange={(e) => setFirst(e.target.value)} className={INPUT} autoFocus />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="last" className="text-meta font-semibold text-soft">
            Last name
          </label>
          <input id="last" autoComplete="family-name" value={last} onChange={(e) => setLast(e.target.value)} className={INPUT} />
        </div>

        {error && (
          <p role="alert" className="text-sm font-semibold text-augie-gold">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="mt-2 flex items-center justify-center bg-augie-gold py-[15px] text-base font-semibold text-ink disabled:opacity-60"
        >
          {busy ? "Saving" : "Continue"}
        </button>
        {email && <p className="text-center text-meta text-soft">Signed in as {email}</p>}
      </form>
    </div>
  );
}
