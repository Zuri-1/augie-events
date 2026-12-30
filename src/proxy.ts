// Runs before every page. Nobody can browse signed out: without a session you
// get the sign-in screen, and after signing in you land on the page you
// were trying to open (a shared event link, for example).
// The database has the same rule (supabase/migrations, file 16).

import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { AFTER_SIGN_IN } from "@/lib/after-sign-in";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, supabaseConfigured } from "@/lib/supabase/env";

// Open to everyone: the sign-in screen, the Log out page and Google's way back.
const OPEN = ["/", "/logout", "/auth/callback"];

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (OPEN.includes(pathname) || !supabaseConfigured) return NextResponse.next();

  let response = NextResponse.next({ request });
  const db = createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      // An old session was renewed: pass it on to the page and the browser.
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  // Checks the session is real, not just that a cookie is there.
  const { data } = await db.auth.getClaims();
  if (data?.claims) return response;

  const toSignIn = NextResponse.redirect(new URL("/", request.url));
  response.cookies.getAll().forEach((c) => toSignIn.cookies.set(c));
  toSignIn.cookies.set(AFTER_SIGN_IN, pathname + search, {
    httpOnly: true,
    sameSite: "lax",
    secure: request.nextUrl.protocol === "https:",
    maxAge: 60 * 60,
    path: "/",
  });
  return toSignIn;
}

// Everything except the app's own scripts and images. (/api checks its own callers.)
export const config = {
  matcher: ["/((?!_next/static|_next/image|api/|brand/|logo\\.png$|favicon\\.ico$).*)"],
};
