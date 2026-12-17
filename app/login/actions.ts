"use server";

// Email and password login. Sign up makes the account already confirmed with
// the secret key, then logs in: Supabase's built-in email sender only reaches
// the project's own team, so a confirmation email would never arrive.
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { checkCredentials, type CredentialErrors } from "@/lib/validate";

export type Mode = "login" | "signup";
export type LoginFormState = {
  errors?: CredentialErrors & { form?: string };
  email?: string;
  /** Set after a signup: the form tells Sled's tracking script, then goes to /app. */
  signedUp?: boolean;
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
  if (!checked.ok) return { errors: checked.errors, email };

  if (mode === "signup") {
    const failure = await createConfirmedUser(checked.value.email, checked.value.password);
    if (failure) return { errors: { form: failure }, email };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(checked.value);
  if (error) {
    // Never say which of the two was wrong: that would tell a stranger the email has an account.
    const message =
      error.code === "invalid_credentials"
        ? "Wrong email or password."
        : "Couldn't log you in just now. Try again in a minute.";
    return { errors: { form: message }, email };
  }
  if (mode === "signup") return { signedUp: true };
  redirect("/app");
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
