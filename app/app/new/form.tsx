"use client";

import { useActionState } from "react";
import { createCampaign, type CampaignFormState } from "../actions";

export function NewCampaignForm() {
  const [state, action, pending] = useActionState<CampaignFormState, FormData>(
    createCampaign,
    {},
  );
  const e = state.errors ?? {};

  return (
    <form action={action} className="flex max-w-[620px] flex-col gap-7 lg:pt-3" noValidate>
      <label className="flex flex-col gap-1">
        <span className="font-semibold">Name</span>
        <input
          name="name"
          className="field"
          maxLength={80}
          defaultValue={state.values?.name}
          placeholder="Launch week"
          aria-invalid={!!e.name}
          aria-describedby={e.name ? "name-error" : undefined}
        />
        {e.name && (
          <span id="name-error" role="alert" className="text-[16px]">
            <span className="hl font-semibold">{e.name}</span>
          </span>
        )}
      </label>
      <label className="flex flex-col gap-1">
        <span className="font-semibold">Project address</span>
        <input
          name="url"
          className="field"
          inputMode="url"
          defaultValue={state.values?.url}
          placeholder="https://myapp.com"
          aria-invalid={!!e.url}
          aria-describedby={e.url ? "url-error" : "url-help"}
        />
        {e.url ? (
          <span id="url-error" role="alert" className="text-[16px]">
            <span className="hl font-semibold">{e.url}</span>
          </span>
        ) : (
          <span id="url-help" className="text-[16px]">
            Your links will point here, with ?ref= added.
          </span>
        )}
      </label>
      {e.form && (
        <p role="alert" className="text-[16px]">
          <span className="hl font-semibold">{e.form}</span>
        </p>
      )}
      <button type="submit" className="btn self-start" disabled={pending}>
        {pending ? "Creating…" : "Create campaign"}
      </button>
    </form>
  );
}
