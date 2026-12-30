// Remembers which page someone was opening when they were asked to sign in.
// proxy.ts writes this cookie and the sign-in callback reads it.

export const AFTER_SIGN_IN = "after-sign-in";

/** Only ever a page on this site; anything odd goes to the feed. */
export function pageAfterSignIn(saved: string | undefined, origin: string): URL {
  const feed = new URL("/feed", origin);
  if (!saved?.startsWith("/")) return feed;
  try {
    const url = new URL(saved, origin);
    return url.origin === origin ? url : feed;
  } catch {
    return feed;
  }
}
