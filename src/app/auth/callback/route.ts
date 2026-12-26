// Where the sign-in email link and Google send people back to. Swaps the
// one-time code in the URL for a session cookie, then opens the feed.
// The database turns away anyone without an @augustana.edu address.

import { NextResponse, type NextRequest } from "next/server";
import { serverClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const code = url.searchParams.get("code");
  const back = (problem: string) => NextResponse.redirect(new URL(`/?error=${problem}`, url.origin));

  // Supabase sends an error here when the database refuses the account.
  if (url.searchParams.get("error")) return back("not-augustana");
  if (!code) return back("link-expired");

  const db = await serverClient();
  const { error } = await db.auth.exchangeCodeForSession(code);
  if (error) return back("link-expired");
  return NextResponse.redirect(new URL("/feed", url.origin));
}
