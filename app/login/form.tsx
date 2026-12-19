"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useActionState, useEffect, useId, useState } from "react";
import { Question } from "@/components/question";
import { ThemeToggle } from "@/components/theme-toggle";
import { Wordmark } from "@/components/wordmark";
import { SLED_CAMPAIGN_ID } from "@/lib/self-tracking";
import { continueWith, logIn, type LoginFormState, type Mode, type ProviderFormState } from "./actions";

const COPY = {
  login: {
    title: "Which account was it",
    intro: "Log in to see which posts brought people since you were last here.",
    switchText: "New to Sled?",
    switchLink: { href: "/signup", label: "Create an account" },
  },
  signup: {
    title: "Which site is it for",
    intro: "Next, we show you what to add to your site and where. There is no password to make up.",
    switchText: "Already have an account?",
    switchLink: { href: "/login", label: "Log in" },
  },
} as const;

/** The whole log-in or sign-up screen. */
export function AuthScreen({ mode }: { mode: Mode }) {
  const copy = COPY[mode];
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
          <h1 className="big t1">
            <Question>{copy.title}</Question>
          </h1>
          <p className="mt-6 max-w-[26em] text-[20px]">{copy.intro}</p>
        </div>
        <div className="flex max-w-[620px] flex-col gap-8 lg:pt-3">
          <Suspense>
            <CameBackWithProblem />
          </Suspense>
          <ProviderForm mode={mode} />
          <div className="flex flex-col items-start gap-2">
            {mode === "login" && <PasswordForm />}
            <p className="flex flex-wrap items-center gap-x-[0.35em]">
              {copy.switchText}{" "}
              <Link href={copy.switchLink.href} className="act content-center">
                {copy.switchLink.label}
              </Link>
            </p>
            <Link href="/privacy" className="act content-center">
              What does Sled keep?
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}

/** /auth/callback sends people here when the login did not finish. */
function CameBackWithProblem() {
  if (!useSearchParams().has("problem")) return null;
  return <FormError>That login didn&apos;t finish. Try again.</FormError>;
}

function FormError({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert">
      <span className="hl font-semibold">{children}</span>
    </p>
  );
}

function ProviderForm({ mode }: { mode: Mode }) {
  const [state, action, pending] = useActionState<ProviderFormState, FormData>(continueWith.bind(null, mode), {});
  const tracking = useSledTracking(mode);

  return (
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
          error={state.errors?.url}
        />
      )}
      {state.errors?.form && <FormError>{state.errors.form}</FormError>}
      <div className="flex flex-wrap gap-4">
        <button type="submit" name="provider" value="github" className="btn" disabled={pending}>
          Continue with GitHub
        </button>
        <button type="submit" name="provider" value="google" className="btn" disabled={pending}>
          Continue with Google
        </button>
      </div>
    </form>
  );
}

/** For accounts made before GitHub and Google. Closed until asked for. */
function PasswordForm() {
  const [state, action, pending] = useActionState<LoginFormState, FormData>(logIn, {});
  const errors = state.errors ?? {};

  return (
    <details className="w-full">
      <summary className="act">Log in with a password</summary>
      <form action={action} className="mt-4 mb-8 flex flex-col gap-7" noValidate>
        <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={state.email} error={errors.email} />
        <Field label="Password" name="password" type="password" autoComplete="current-password" error={errors.password} />
        {errors.form && <FormError>{errors.form}</FormError>}
        <button type="submit" className="btn self-start" disabled={pending}>
          {pending ? "Logging in…" : "Log in"}
        </button>
      </form>
    </details>
  );
}

function Field({
  label,
  error,
  hint,
  ...input
}: { label: string; name: string; error?: string; hint?: string } & React.ComponentProps<"input">) {
  const note = error ?? hint;
  // Not the field's name: Next.js keeps the last screen hidden in the page, and
  // two fields with one id would send a click on the label to the hidden one.
  const id = useId();
  const noteId = `${id}-note`;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <input
        id={id}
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
