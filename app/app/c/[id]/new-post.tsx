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
    <section className="asker blue wrap">
      <form onSubmit={submit}>
        <label htmlFor={`${listId}-input`}>Where are you posting?</label>
        <div className="asker-row">
          <input
            id={`${listId}-input`}
            className="field"
            list={listId}
            value={place}
            onChange={(e) => setPlace(e.target.value)}
            placeholder="r/webdev"
            maxLength={80}
            autoComplete="off"
            spellCheck={false}
          />
          <datalist id={listId}>
            {places.map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
          <button type="submit" className="btn" disabled={pending || !place.trim()}>
            {pending ? "Making…" : "Make link"}
          </button>
        </div>
      </form>
      <div aria-live="polite">
        {result && "error" in result && (
          <p role="alert" className="mt-5">
            <span className="hl font-semibold">{result.error}</span>
          </p>
        )}
        {result && "link" in result && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-2">
            <div className="min-w-0">
              <p className="asker-link" data-testid="new-link">
                {result.link}
              </p>
              <p>{result.copied ? "Copied. Paste it into your post." : "Copy it into your post."}</p>
            </div>
            <CopyButton text={result.link} />
          </div>
        )}
      </div>
    </section>
  );
}
