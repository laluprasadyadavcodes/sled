"use client";

import { useState, useTransition } from "react";
import { deleteCampaign } from "../../actions";

export function DeleteCampaign({ id, name }: { id: string; name: string }) {
  const [typed, setTyped] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  return (
    <details className="panel p-5 sm:p-6">
      <summary className="min-h-11 cursor-pointer content-center font-semibold">
        Delete this campaign
      </summary>
      <form
        className="mt-4 flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          start(async () => {
            const res = await deleteCampaign(id, typed);
            if (res && !res.ok) setError(res.error);
          });
        }}
      >
        <p className="text-[16px]">
          This deletes every link, visit and signup in this campaign. It cannot be undone. Links
          already posted will stop being counted.
        </p>
        <label className="flex flex-col gap-2 text-[16px]">
          <span>
            Type <strong className="break-all">{name}</strong> to confirm
          </span>
          <input className="field" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
        </label>
        {error && (
          <p role="alert" className="text-[16px]">
            {error}
          </p>
        )}
        <button type="submit" className="btn self-start" disabled={pending || typed.trim() !== name}>
          {pending ? "Deleting…" : "Delete campaign"}
        </button>
      </form>
    </details>
  );
}
