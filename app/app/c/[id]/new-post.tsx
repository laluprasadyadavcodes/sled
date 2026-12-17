"use client";

import { useId, useState, useTransition } from "react";
import { CopyButton, copyText } from "@/components/copy-button";
import { createPost } from "../../actions";

export function NewPost({
  campaignId,
  places,
}: {
  campaignId: string;
  places: string[];
}) {
  const listId = useId();
  const [place, setPlace] = useState("");
  const [pending, start] = useTransition();
  const [result, setResult] = useState<
    { link: string; copied: boolean } | { error: string } | null
  >(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const res = await createPost(campaignId, place);
      if (!res.ok) return setResult({ error: res.error });
      const copied = await copyText(res.link);
      setResult({ link: res.link, copied });
      setPlace("");
    });
  }

  return (
    <section className="panel flex flex-col gap-4 p-5 sm:p-6" aria-labelledby="new-post-title">
      <h2 id="new-post-title" className="text-[20px] font-semibold">
        New post
      </h2>
      <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor={`${listId}-input`}>
          Where are you posting?
        </label>
        <input
          id={`${listId}-input`}
          className="field"
          list={listId}
          value={place}
          onChange={(e) => setPlace(e.target.value)}
          placeholder="Where are you posting? Such as r/webdev"
          maxLength={80}
          autoComplete="off"
        />
        <datalist id={listId}>
          {places.map((p) => (
            <option key={p} value={p} />
          ))}
        </datalist>
        <button type="submit" className="btn" disabled={pending || !place.trim()}>
          {pending ? "Making…" : "Make link"}
        </button>
      </form>
      <div aria-live="polite">
        {result && "error" in result && (
          <p role="alert" className="text-[16px]">
            {result.error}
          </p>
        )}
        {result && "link" in result && (
          <div className="flex flex-col gap-2 rounded-xl bg-sky/40 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-[14px]">
                {result.copied ? "Copied. Paste it into your post." : "Your link:"}
              </p>
              <p className="font-medium break-all" data-testid="new-link">
                {result.link}
              </p>
            </div>
            <CopyButton text={result.link} />
          </div>
        )}
      </div>
    </section>
  );
}
