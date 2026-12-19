"use server";

// New accounts come from GitHub or Google, which have already checked the
// person's email, so Sled sends no email. Passwords only work for accounts
// made before that (December 2026).
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { savePendingSignup } from "@/lib/pending-signup";
import { checkCredentials, checkSite, type CredentialErrors } from "@/lib/validate";

export type Mode = "login" | "signup";
export type ProviderFormState = { errors?: { url?: string; form?: string }; url?: string };
export type LoginFormState = { errors?: CredentialErrors & { form?: string }; email?: string };

const PROVIDERS = ["github", "google"] as const;

/** Sends the person to GitHub or Google. They come back to /auth/callback. */
export async function continueWith(mode: Mode, _prev: ProviderFormState, form: FormData): Promise<ProviderFormState> {
  const provider = PROVIDERS.find((name) => name === form.get("provider"));
  if (!provider) return { errors: { form: "Choose GitHub or Google." } };

  if (mode === "signup") {
    // Sign up also asks for the site, so the next screen can show its code.
    const url = text(form, "url");
    const site = checkSite(url);
    if (!site.ok) return { errors: { url: site.errors.url }, url };
    await savePendingSignup({ url, ref: text(form, "sled_ref"), visitor: text(form, "sled_visitor") });
  }

  // Next.js only runs this if Origin matches the site, and Supabase only sends
  // people back to addresses on its own list.
  const origin = (await headers()).get("origin");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: `${origin}/auth/callback` },
  });
  if (error || !data.url) return { errors: { form: "Couldn't log you in just now. Try again in a minute." } };
  redirect(data.url);
}

export async function logIn(_prev: LoginFormState, form: FormData): Promise<LoginFormState> {
  const checked = checkCredentials(form.get("email"), form.get("password"));
  const email = text(form, "email");
  if (!checked.ok) return { errors: checked.errors, email };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(checked.value);
  if (!error) redirect("/app");

  // Never say which of the two was wrong: that would tell a stranger the email has an account.
  const message =
    error.code === "invalid_credentials"
      ? "Wrong email or password."
      : "Couldn't log you in just now. Try again in a minute.";
  return { errors: { form: message }, email };
}

/** A form field as text. Cut short, because it may go into a cookie. */
function text(form: FormData, name: string) {
  return String(form.get(name) ?? "").slice(0, 1000);
}
