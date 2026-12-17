import { createClient } from "@supabase/supabase-js";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { USER_FILE } from "./global-setup";

// Deletes the test user, which also deletes every campaign it made.
export default async function globalTeardown() {
  if (!existsSync(USER_FILE)) return;
  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false } },
  );
  await admin.auth.admin.deleteUser(readFileSync(USER_FILE, "utf8").trim());
  rmSync("e2e/.auth", { recursive: true, force: true });
}
