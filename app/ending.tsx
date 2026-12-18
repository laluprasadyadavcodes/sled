"use client";

import Link from "next/link";
import { useState } from "react";
import { Mark } from "@/components/mark";

/** The question straightens into an answer when someone reaches for the button. */
export function Ending() {
  const [isAnswered, setIsAnswered] = useState(false);
  return (
    <section className="ending blue wrap">
      <div>
        <h2 className="big">So, which post was it</h2>
        <Link
          href="/signup"
          className="btn"
          onPointerEnter={() => setIsAnswered(true)}
          onPointerLeave={() => setIsAnswered(false)}
          onFocus={() => setIsAnswered(true)}
          onBlur={() => setIsAnswered(false)}
        >
          Start free
        </Link>
      </div>
      <Mark answered={isAnswered} className="ending-mark" />
    </section>
  );
}
