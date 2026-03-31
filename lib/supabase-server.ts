import { createClient } from "@supabase/supabase-js";

/** Server-side Supabase admin client — uses service role key, bypasses RLS.
 *  Works over HTTPS (port 443) — no TCP port blocking issues. */
export function createAdminClient() {
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}
