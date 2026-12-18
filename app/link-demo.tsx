"use client";

import { useState } from "react";
import { CopyButton } from "@/components/copy-button";
import { opinionOn } from "@/lib/asides";
import { addRefToUrl, nextRef, refBase } from "@/lib/refs";

/** Try it without an account: the same rules as the real app, nothing saved. */
export function LinkDemo() {
  const [place, setPlace] = useState("Discord server A");
  const link = addRefToUrl("https://myapp.com", nextRef(refBase(place), []));
  const [address, query] = link.split("?");

  return (
    <section className="asker blue wrap" id="try">
      <label htmlFor="demo-place">Where are you posting? Try it, no account needed.</label>
      <div className="asker-row">
        <input
          id="demo-place"
          className="field"
          value={place}
          onChange={(e) => setPlace(e.target.value)}
          maxLength={80}
          autoComplete="off"
          spellCheck={false}
        />
        <CopyButton text={link} label="Copy link" className="btn" />
      </div>
      <output htmlFor="demo-place" className="demo-out">
        <span className="asker-link">
          {address}
          <b>?{query}</b>
        </span>
        <span className="t3">{opinionOn(place)}</span>
      </output>
    </section>
  );
}
