"use server";

// Local-only test login, so the whole app can be tried without setting up
// GitHub login first. It signs in as one fixed test user, made with the secret
// key. It refuses to run in production (Vercel), where only GitHub login works.
import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const TEST_EMAIL = "sled-local-tester@example.com";

export async function testLogin() {
  if (process.env.NODE_ENV === "production") redirect("/login?error=test-login");

  const admin = createAdminClient();
  // A fresh password every time: nobody needs to remember it.
  const password = randomUUID();
  const { data: list } = await admin.auth.admin.listUsers({ perPage: 1000 });
  const existing = list?.users.find((u) => u.email === TEST_EMAIL);
  const result = existing
    ? await admin.auth.admin.updateUserById(existing.id, { password })
    : await admin.auth.admin.createUser({ email: TEST_EMAIL, password, email_confirm: true });
  if (result.error) redirect("/login?error=test-login");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: TEST_EMAIL, password });
  if (error) redirect("/login?error=test-login");
  redirect("/app");
}
