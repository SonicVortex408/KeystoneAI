// Public Supabase settings. Inlined at build time, so they are safe to read in the browser.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

/** Without these, Keystone runs in local mode: no sign-in, data stays in this browser. */
export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);
