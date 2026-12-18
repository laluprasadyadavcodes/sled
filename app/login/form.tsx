"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Wordmark } from "@/components/wordmark";
import { SLED_CAMPAIGN_ID } from "@/lib/self-tracking";
import { MIN_PASSWORD } from "@/lib/validate";
import { logIn, signUp, type LoginFormState, type Mode } from "./actions";

const COPY = {
  login: {
    title: "Which account was it?",
    intro: "Log in to see which posts brought people since you were last here.",
    button: "Log in",
    busy: "Logging in…",
    passwordHint: undefined,
    autocomplete: "current-password",
    switchText: "New to Sled?",
    switchLink: { href: "/signup", label: "Create an account" },
  },
  signup: {
    title: "Which site is it for?",
    intro: "Next, we show you what to add to your site and where. There is no email to confirm.",
    button: "Create account",
    busy: "Creating your account…",
    passwordHint: `At least ${MIN_PASSWORD} characters.`,
    autocomplete: "new-password",
    switchText: "Already have an account?",
    switchLink: { href: "/login", label: "Log in" },
  },
} as const;

/** The whole log-in or sign-up screen. */
export function AuthScreen({ mode }: { mode: Mode }) {
  return (
    <>
      <header className="nav wrap">
        <Wordmark />
        <nav>
          <ThemeToggle />
        </nav>
      </header>
      <main className="wrap grid gap-x-16 gap-y-10 pt-[4vh] pb-16 lg:grid-cols-2">
        <div>
          <h1 className="big t1">{COPY[mode].title}</h1>
          <p className="mt-6 max-w-[26em] text-[20px]">{COPY[mode].intro}</p>
        </div>
        <LoginForm mode={mode} />
      </main>
    </>
  );
}

function Field({
  label,
  error,
  hint,
  ...input
}: { label: string; name: string; error?: string; hint?: string } & React.ComponentProps<"input">) {
  const note = error ?? hint;
  const noteId = `${input.name}-note`;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={input.name} className="font-semibold">
        {label}
      </label>
      <input
        id={input.name}
        className="field"
        aria-invalid={!!error}
        aria-describedby={note ? noteId : undefined}
        {...input}
      />
      {note && (
        <p id={noteId} role={error ? "alert" : undefined} className="mt-1 text-[16px]">
          {error ? <span className="hl font-semibold">{error}</span> : note}
        </p>
      )}
    </div>
  );
}

function LoginForm({ mode }: { mode: Mode }) {
  const [state, action, pending] = useActionState<LoginFormState, FormData>(
    mode === "login" ? logIn : signUp,
    {},
  );
  const errors = state.errors ?? {};
  const copy = COPY[mode];
  const tracking = useSledTracking(mode);

  return (
    <div className="flex max-w-[620px] flex-col gap-8 lg:pt-3">
      <form action={action} className="flex flex-col gap-7" noValidate>
        {tracking && (
          <>
            <input type="hidden" name="sled_visitor" value={tracking.visitor} />
            <input type="hidden" name="sled_ref" value={tracking.ref} />
          </>
        )}
        {mode === "signup" && (
          <Field
            label="Your site"
            name="url"
            inputMode="url"
            autoComplete="url"
            autoCapitalize="none"
            placeholder="myapp.com"
            defaultValue={state.url}
            error={errors.url}
          />
        )}
        <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={state.email} error={errors.email} />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete={copy.autocomplete}
          error={errors.password}
          hint={copy.passwordHint}
        />
        {errors.form && (
          <p role="alert">
            <span className="hl font-semibold">{errors.form}</span>
          </p>
        )}
        <button type="submit" className="btn self-start" disabled={pending}>
          {pending ? copy.busy : copy.button}
        </button>
      </form>
      <p>
        {copy.switchText}{" "}
        <Link href={copy.switchLink.href} className="act">
          {copy.switchLink.label}
        </Link>
      </p>
    </div>
  );
}

/**
 * On the signup page: the visitor ID and link that sled.js saved when this
 * person arrived from a Sled link, so the server can count the signup.
 */
function useSledTracking(mode: Mode) {
  const [tracking, setTracking] = useState<{ visitor: string; ref: string } | null>(null);
  useEffect(() => {
    if (mode !== "signup") return;
    const read = () => {
      try {
        const visitor = localStorage.getItem("sled_visitor");
        const ref = localStorage.getItem(`sled_ref_${SLED_CAMPAIGN_ID}`);
        if (visitor && ref) setTracking({ visitor, ref });
        return !!(visitor && ref);
      } catch {
        return true; // storage blocked: nothing to read
      }
    };
    if (read()) return;
    // sled.js saves the link a moment after the page opens. Look for 10 seconds.
    let tries = 0;
    const timer = setInterval(() => {
      if (read() || ++tries >= 20) clearInterval(timer);
    }, 500);
    return () => clearInterval(timer);
  }, [mode]);
  return tracking;
}
