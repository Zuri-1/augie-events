"use client";

// The sign-in button on the first screen. Google is the only way in, and only
// for @augustana.edu accounts: Google's picker shows just those, and the
// database refuses anyone else. Setup steps are in supabase/README.md.

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { browserClient } from "@/lib/supabase/browser";
import { useMe } from "@/lib/me";

const DOMAIN = "augustana.edu";

const PROBLEMS: Record<string, string> = {
  "not-augustana": "Only @augustana.edu accounts can sign in.",
  "not-finished": "Sign-in didn't finish. Try again.",
};

export function SignInForm() {
  const me = useMe();
  const problem = useSearchParams().get("error");
  const [error, setError] = useState(problem ? (PROBLEMS[problem] ?? "") : "");

  async function google() {
    const db = browserClient();
    if (!db) return setError("Sign-in isn't set up yet.");
    setError("");
    // When this works the browser leaves for Google, so there's nothing after it.
    const { error } = await db.auth.signInWithOAuth({
      provider: "google",
      // hd= shows only Augustana accounts in Google's picker.
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: { hd: DOMAIN, prompt: "select_account" },
      },
    });
    if (error) setError("Couldn't open Google sign-in. Try again.");
  }

  if (me.signedIn) {
    return (
      <div className="mt-[26px] flex flex-col gap-3">
        <Link href="/feed" className="flex items-center justify-center bg-augie-gold py-[15px] text-base font-semibold text-ink">
          Open the feed
        </Link>
        <p className="text-center text-meta text-soft">Signed in as {me.email}</p>
      </div>
    );
  }

  return (
    <div className="mt-[26px] flex flex-col gap-3">
      <button
        type="button"
        onClick={google}
        className="flex items-center justify-center bg-augie-gold py-[15px] text-base font-semibold text-ink"
      >
        Continue with Google
      </button>
      <p className="text-center text-meta text-mute">Use your @augustana.edu account.</p>
      {error && (
        <p role="alert" className="text-center text-sm font-semibold text-augie-gold">
          {error}
        </p>
      )}
    </div>
  );
}
