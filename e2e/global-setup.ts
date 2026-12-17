// Makes a throwaway test user and saves a signed-in browser state for tests.
// GitHub login cannot be automated, so tests use an email/password user
// created with the secret key (docs/testing.md: "use a seeded session").
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";

export const STATE = "e2e/.auth/user.json";
export const USER_FILE = "e2e/.auth/user-id.txt";

export default async function globalSetup() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
  const secret = process.env.SUPABASE_SECRET_KEY!;
  const admin = createClient(url, secret, { auth: { persistSession: false } });

  const email = `sled-e2e-${randomUUID().slice(0, 8)}@example.com`;
  const password = randomUUID();
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) throw new Error(`Could not create the test user: ${error.message}`);

  // Sign in through the same cookie format the app uses.
  const jar = new Map<string, string>();
  const supabase = createServerClient(url, publishable, {
    cookies: {
      getAll: () => [...jar].map(([name, value]) => ({ name, value })),
      setAll: (list) => list.forEach(({ name, value }) => jar.set(name, value)),
    },
  });
  const signIn = await supabase.auth.signInWithPassword({ email, password });
  if (signIn.error) throw new Error(`Test sign-in failed: ${signIn.error.message}`);

  mkdirSync("e2e/.auth", { recursive: true });
  writeFileSync(USER_FILE, data.user.id);
  writeFileSync(
    STATE,
    JSON.stringify({
      cookies: [...jar].map(([name, value]) => ({
        name,
        value,
        domain: "localhost",
        path: "/",
        expires: -1,
        httpOnly: false,
        secure: false,
        sameSite: "Lax",
      })),
      origins: [],
    }),
  );
}
