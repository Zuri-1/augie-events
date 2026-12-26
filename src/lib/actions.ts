"use server";

// Runs on the server after someone posts, edits or deletes an event, so
// every screen shows the change right away instead of within a minute.
// Changing the data itself happens in the browser, where Row Level Security
// checks who is asking; this only clears the cached lists.

import { updateTag } from "next/cache";

export async function refreshCatalog() {
  updateTag("catalog");
}
