// The clients that load groups, IMs and events on the server. They never
// touch cookies, so their results can be cached and shared by every student.

import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, supabaseConfigured } from "./env";

const client = (key: string) =>
  createClient(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });

/**
 * Reads the lists with the server's secret key, because the database doesn't
 * show them to signed-out callers. That key skips Row Level Security:
 * only use this to read things every signed-in student may see.
 */
export function listReader() {
  const key = process.env.SUPABASE_SECRET_KEY;
  return supabaseConfigured && key ? client(key) : null;
}

/** The public key. Works until supabase/migrations file 16 has been run. */
export function publicClient() {
  return supabaseConfigured ? client(SUPABASE_PUBLISHABLE_KEY) : null;
}
