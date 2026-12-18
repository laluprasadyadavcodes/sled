"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { Mark } from "@/components/mark";
import { readRef, replyToRef } from "@/lib/asides";

const never = () => () => {};

/** The opening. Someone who came through a Sled link sees their own ref in it. */
export function Hero() {
  const theirs = useSyncExternalStore(never, () => readRef(location.search), () => null);
  const ref = theirs ?? "webdev-1";

  useEffect(() => {
    console.log(
      "%c?ref=you",
      "font:800 44px sans-serif;color:#1a1aff;background:#ffe600;padding:4px 12px",
      "\nWhich post brought you to the console?",
    );
  }, []);

  return (
    <section className="hero wrap">
      <h1 className="big">
        <span data-ledge>Which post</span> <span data-ledge>brought {theirs ? "you" : "them"}</span>
      </h1>
      <p className="big hero-ref" style={{ "--len": ref.length + 4 } as React.CSSProperties}>
        <Mark />
        <span key={ref} className="typed">
          ref=<span className="hl">{ref}</span>
        </span>
      </p>
      <div className="hero-foot">
        <p>
          {theirs
            ? replyToRef(theirs)
            : "Sled gives every post you write its own link. When someone signs up, you know the exact post they came from."}
        </p>
        <Link href="/signup" className="btn">
          Start free
        </Link>
      </div>
    </section>
  );
}
