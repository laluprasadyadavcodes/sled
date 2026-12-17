import "server-only";
// Secret-key client for the tracking endpoints only. It skips Row Level
// Security, so it must never reach the browser: the import above makes the
// build fail if a browser file imports this one.
import { createClient } from "@supabase/supabase-js";

export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
