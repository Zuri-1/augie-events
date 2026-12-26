// Deleting a post, used by the event page and by Admin's reports.
// Row Level Security decides who may do it.

import { browserClient } from "./supabase/browser";
import { posterFile } from "./links";

/** Delete an event and its poster. Returns an error message, or "" when it worked. */
export async function deletePost(eventId: string): Promise<string> {
  const db = browserClient();
  if (!db) return "Supabase isn't set up.";
  const { data, error } = await db.from("events").delete().eq("id", eventId).select("poster_url");
  if (error) return error.message;
  if (!data.length) return "It's already gone, or you can't delete it.";

  const file = posterFile(data[0].poster_url);
  if (file) await deletePosterFile(file);
  return "";
}

/**
 * Take a poster off the public bucket. A failure is only logged, since the
 * post itself is already gone; supabase/README.md shows how to find leftovers.
 */
export async function deletePosterFile(file: string) {
  const { data, error } = (await browserClient()?.storage.from("posters").remove([file])) ?? {};
  // Storage answers with an empty list, not an error, when it isn't allowed.
  if (error || !data?.length) console.error("Couldn't delete the poster file", file, error?.message ?? "");
}
