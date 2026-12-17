"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function GitHubButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function logIn() {
    setBusy(true);
    setError(false);
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "github",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setBusy(false);
      setError(true);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <button type="button" className="btn self-start" onClick={logIn} disabled={busy}>
        {busy ? "Opening GitHub…" : "Log in with GitHub"}
      </button>
      {error && (
        <p role="alert" className="text-[16px]">
          Login did not finish. Try again. If it keeps failing, GitHub login may not be
          switched on yet.
        </p>
      )}
    </div>
  );
}
