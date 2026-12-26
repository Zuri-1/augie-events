"use client";

// The sign-in buttons on the first screen. Two ways in, both limited to
// @augustana.edu addresses (checked here for a quick message, and enforced
// by the database, which refuses anyone else):
// - Email: Supabase sends a one-tap sign-in link. Works with no extra setup.
// - Google: needs a Google OAuth client added in Supabase (see supabase/README.md).

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { browserClient } from "@/lib/supabase/browser";
import { useMe } from "@/lib/me";

const DOMAIN = "augustana.edu";

const PROBLEMS: Record<string, string> = {
  "not-augustana": "Only @augustana.edu accounts can sign in.",
  "link-expired": "That sign-in link expired or was already used. Send a new one.",
};

export function SignInForm() {
  const me = useMe();
  const problem = useSearchParams().get("error");
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(problem ? (PROBLEMS[problem] ?? "") : "");

  const callback = () => `${window.location.origin}/auth/callback`;

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    const address = email.trim().toLowerCase();
    if (!address.endsWith(`@${DOMAIN}`)) {
      setError("Use your @augustana.edu email.");
      return;
    }
    const db = browserClient();
    if (!db) return setError("Sign-in isn't set up yet.");
    setBusy(true);
    setError("");
    const { error } = await db.auth.signInWithOtp({ email: address, options: { emailRedirectTo: callback() } });
    setBusy(false);
    if (error) setError(error.status === 429 ? "Too many links sent. Wait a minute and try again." : error.message);
    else setSent(true);
  }

  async function google() {
    const db = browserClient();
    if (!db) return setError("Sign-in isn't set up yet.");
    const { error } = await db.auth.signInWithOAuth({
      provider: "google",
      // hd= shows only Augustana accounts in Google's picker.
      options: { redirectTo: callback(), queryParams: { hd: DOMAIN, prompt: "select_account" } },
    });
    if (error) setError("Google sign-in isn't switched on yet. Use the email link for now.");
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

  if (sent) {
    return (
      <div role="status" className="mt-[26px] flex flex-col gap-2 border-l-[3px] border-augie-gold pl-4">
        <p className="font-display text-xl font-bold uppercase">Check your email</p>
        <p className="text-sm text-mute">
          We sent a sign-in link to {email.trim()}. Open it on this device. It works once.
        </p>
        <button type="button" onClick={() => setSent(false)} className="self-start py-1 text-sm font-semibold text-augie-gold">
          Use a different email
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={sendLink} className="mt-[26px] flex flex-col gap-3">
      <button
        type="button"
        onClick={google}
        className="flex items-center justify-center bg-augie-gold py-[15px] text-base font-semibold text-ink"
      >
        Continue with Google
      </button>
      <div className="flex items-center gap-3 text-meta text-soft">
        <span className="h-px grow bg-soft/40" />
        or get an email link
        <span className="h-px grow bg-soft/40" />
      </div>
      <label htmlFor="email" className="sr-only">
        Augustana email
      </label>
      <div className="flex">
        <input
          id="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@augustana.edu"
          className="h-[50px] min-w-0 grow bg-paper px-3 text-body text-ink outline-none focus:ring-2 focus:ring-augie-gold"
        />
        <button
          type="submit"
          disabled={busy}
          className="w-[96px] shrink-0 border-2 border-paper text-[15px] font-semibold text-paper disabled:opacity-60"
        >
          {busy ? "Sending" : "Send link"}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm font-semibold text-augie-gold">
          {error}
        </p>
      )}
    </form>
  );
}
