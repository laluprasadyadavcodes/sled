"use server";

// Email and password login. Sign up makes the account already confirmed with
// the secret key, then logs in: Supabase's built-in email sender only reaches
// the project's own team, so a confirmation email would never arrive.
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { parseBeacon } from "@/lib/ingest";
import { SLED_CAMPAIGN_ID } from "@/lib/self-tracking";
import { recordSignup } from "@/lib/signups";
import { checkCampaign, checkCredentials, withScheme, type CredentialErrors } from "@/lib/validate";

export type Mode = "login" | "signup";
export type LoginFormState = {
  errors?: CredentialErrors & { url?: string; form?: string };
  email?: string;
  url?: string;
};

export async function logIn(_prev: LoginFormState, form: FormData): Promise<LoginFormState> {
  return submit("login", form);
}

export async function signUp(_prev: LoginFormState, form: FormData): Promise<LoginFormState> {
  return submit("signup", form);
}

async function submit(mode: Mode, form: FormData): Promise<LoginFormState> {
  const checked = checkCredentials(form.get("email"), form.get("password"));
  const email = String(form.get("email") ?? "");
  const url = String(form.get("url") ?? "");
  // Sign up also asks for the site, so the next screen can show its code.
  const site = mode === "signup" ? checkCampaign(siteName(url), withScheme(url)) : null;
  const urlError = site && !site.ok ? site.errors.url : undefined;
  if (!checked.ok || urlError) {
    return { errors: { ...(checked.ok ? {} : checked.errors), url: urlError }, email, url };
  }

  if (mode === "signup") {
    const failure = await createConfirmedUser(checked.value.email, checked.value.password);
    if (failure) return { errors: { form: failure }, email, url };
    await countOwnSignup(form);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(checked.value);
  if (error) {
    // Never say which of the two was wrong: that would tell a stranger the email has an account.
    const message =
      error.code === "invalid_credentials"
        ? "Wrong email or password."
        : "Couldn't log you in just now. Try again in a minute.";
    return { errors: { form: message }, email, url };
  }
  if (site?.ok) {
    const { data } = await supabase.from("campaigns").insert(site.value).select("id").single();
    if (data) redirect(`/app/c/${data.id}/setup`);
  }
  // Without a campaign, /app asks for one.
  redirect("/app");
}

/** "https://www.myapp.com/x" -> "myapp.com", the first campaign's name. */
function siteName(url: string) {
  try {
    return new URL(withScheme(url)).host.replace(/^www\./, "").slice(0, 80) || "My site";
  } catch {
    return "My site"; // the address check reports the problem
  }
}

/**
 * Counts this signup for the Sled link the person arrived through. Done here on
 * the server, because the page leaves for /app as soon as they are logged in.
 * The form sends what sled.js saved in the browser. Never blocks the signup.
 */
async function countOwnSignup(form: FormData) {
  const beacon = parseBeacon(
    JSON.stringify({
      campaign: SLED_CAMPAIGN_ID,
      ref: form.get("sled_ref"),
      visitor: form.get("sled_visitor"),
    }),
  );
  if (!beacon) return;
  try {
    await recordSignup(beacon);
  } catch {
    // Counting must never stop someone from signing up.
  }
}

/** Returns an error message for the person, or null when the account was made. */
async function createConfirmedUser(email: string, password: string) {
  const { error } = await createAdminClient().auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (!error) return null;
  if (error.code === "email_exists") return "There's already an account with this email. Log in instead.";
  if (error.code === "weak_password") return "Choose a stronger password.";
  return "Couldn't create your account just now. Try again in a minute.";
}
