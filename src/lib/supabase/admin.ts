// Supabase client for the daily email job. It uses the secret key, which
// skips Row Level Security, so only server code with its own check on who is
// calling may import it. Never import this in a client component.

import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "./env";

export function adminClient() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!SUPABASE_URL || !key) return null;
  return createClient(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
