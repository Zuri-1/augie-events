// Where Google sends people back to after sign-in. Swaps the
// one-time code in the URL for a session cookie, then opens the page they
// were after (a shared event link), or the feed.
// The database turns away anyone without an @augustana.edu address.

import { NextResponse, type NextRequest } from "next/server";
import { AFTER_SIGN_IN, pageAfterSignIn } from "@/lib/after-sign-in";
import { serverClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const code = url.searchParams.get("code");
  const back = (problem: string) => NextResponse.redirect(new URL(`/?error=${problem}`, url.origin));

  // "access_denied" means they pressed Cancel on Google's page. Any other error
  // is Supabase saying the database refused the account.
  const problem = url.searchParams.get("error");
  if (problem) return back(problem === "access_denied" ? "not-finished" : "not-augustana");
  if (!code) return back("not-finished");

  const db = await serverClient();
  const { error } = await db.auth.exchangeCodeForSession(code);
  if (error) return back("not-finished");
  const response = NextResponse.redirect(pageAfterSignIn(request.cookies.get(AFTER_SIGN_IN)?.value, url.origin));
  response.cookies.delete(AFTER_SIGN_IN);
  return response;
}
