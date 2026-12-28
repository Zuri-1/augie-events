// The two Supabase values the browser is allowed to see. Both are public by
// design: the publishable key only gets what Row Level Security allows.
// The secret key (SUPABASE_SECRET_KEY) is never read here or anywhere in
// the browser; only the daily email job uses it (admin.ts).

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** False until .env.local has both values, so the app still runs without them. */
export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);
