"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";
import { MIN_PASSWORD } from "@/lib/validate";
import { logIn, signUp, type LoginFormState, type Mode } from "./actions";

const COPY = {
  login: {
    title: "Log in",
    button: "Log in",
    busy: "Logging in…",
    passwordHint: undefined,
    autocomplete: "current-password",
    switchText: "New to Sled?",
    switchLink: { href: "/signup", label: "Create an account" },
  },
  signup: {
    title: "Start free",
    button: "Create account",
    busy: "Creating your account…",
    passwordHint: `At least ${MIN_PASSWORD} characters.`,
    autocomplete: "new-password",
    switchText: "Already have an account?",
    switchLink: { href: "/login", label: "Log in" },
  },
} as const;

declare global {
  interface Window {
    sled?: { signup(): Promise<unknown> };
  }
}

/** The whole log-in or sign-up screen: wordmark and form, centred. */
export function AuthScreen({ mode }: { mode: Mode }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-8 px-6 py-16">
      <Link href="/" className="self-start text-[22px] font-bold tracking-[-0.03em]">
        sled
      </Link>
      <LoginForm mode={mode} />
    </main>
  );
}

function LoginForm({ mode }: { mode: Mode }) {
  const [state, action, pending] = useActionState<LoginFormState, FormData>(
    mode === "login" ? logIn : signUp,
    {},
  );
  const errors = state.errors ?? {};
  const copy = COPY[mode];
  const router = useRouter();
  const signedUp = !!state.signedUp;

  // Count the signup before leaving. If an ad blocker stopped sled.js, just go on.
  useEffect(() => {
    if (!signedUp) return;
    const go = () => router.replace("/app");
    if (window.sled) window.sled.signup().finally(go);
    else go();
  }, [signedUp, router]);

  return (
    <div className="panel flex flex-col gap-6 p-8">
      <h1 className="text-[46px] font-semibold leading-none tracking-[-0.04em]">{copy.title}</h1>
      <form action={action} className="flex flex-col gap-5" noValidate>
        <label className="flex flex-col gap-2">
          <span className="font-semibold">Email</span>
          <input
            name="email"
            type="email"
            className="field"
            autoComplete="email"
            defaultValue={state.email}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
          />
          {errors.email && (
            <span id="email-error" role="alert" className="text-[16px]">
              {errors.email}
            </span>
          )}
        </label>
        <label className="flex flex-col gap-2">
          <span className="font-semibold">Password</span>
          <input
            name="password"
            type="password"
            className="field"
            autoComplete={copy.autocomplete}
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? "password-error" : copy.passwordHint ? "password-hint" : undefined}
          />
          {errors.password ? (
            <span id="password-error" role="alert" className="text-[16px]">
              {errors.password}
            </span>
          ) : (
            copy.passwordHint && (
              <span id="password-hint" className="text-[14px]">
                {copy.passwordHint}
              </span>
            )
          )}
        </label>
        {errors.form && (
          <p role="alert" className="text-[16px]">
            {errors.form}
          </p>
        )}
        <button type="submit" className="btn self-start" disabled={pending || signedUp}>
          {pending || signedUp ? copy.busy : copy.button}
        </button>
      </form>
      <p className="text-[16px]">
        {copy.switchText}{" "}
        <Link href={copy.switchLink.href} className="font-semibold underline underline-offset-4">
          {copy.switchLink.label}
        </Link>
      </p>
    </div>
  );
}
