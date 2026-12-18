"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

// Sled's mark: a question mark drawn as one line and a dot. When the question
// is answered, the line straightens and it becomes an exclamation mark.
const QUESTION = [11, 31, 11, 16, 19, 9.5, 31, 9.5, 43, 9.5, 51, 17, 51, 28, 51, 45, 31, 43, 31, 67];
const ANSWER = [31, 0, 31, 7, 31, 14, 31, 22, 31, 29, 31, 37, 31, 45, 31, 52, 31, 60, 31, 67];
const MORPH_MS = 900;

const line = (t: number) => {
  const p = QUESTION.map((v, i) => (v + (ANSWER[i] - v) * t).toFixed(2));
  return `M${p[0]} ${p[1]}C${p.slice(2).join(" ")}`;
};
// Goes a little too far, then settles, like something springing straight.
const spring = (t: number) => 1 - Math.cos(t * Math.PI * 2.5) * (1 - t) ** 2.2;

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * `once` names a moment to celebrate: the first time this browser sees it
 * answered, the mark changes in front of the person. After that it is just "!".
 */
export function Mark({ answered = false, once, className = "" }: { answered?: boolean; once?: string; className?: string }) {
  const path = useRef<SVGPathElement>(null);
  const shown = useRef(answered);

  useBrowserLayoutEffect(() => {
    const draw = (t: number) => path.current?.setAttribute("d", line(t));
    let isNews = shown.current !== answered;
    if (answered && once) {
      try {
        const key = `sled_seen_${once}`;
        if (!localStorage.getItem(key)) isNews = true;
        localStorage.setItem(key, "1");
      } catch {
        // Storage blocked: no celebration, nothing else changes.
      }
    }
    shown.current = answered;
    const to = answered ? 1 : 0;
    if (!isNews || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(to);
      return;
    }
    let raf = 0;
    let start = 0;
    draw(1 - to);
    const tick = (now: number) => {
      start ||= now;
      const t = Math.min(1, (now - start) / MORPH_MS);
      draw(answered ? spring(t) : 1 - spring(t));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      draw(to);
    };
  }, [answered, once]);

  return (
    <span className={`mark ${className}`}>
      <span className="mark-text">{answered ? "!" : "?"}</span>
      <svg viewBox="0 0 62 100" aria-hidden="true">
        <path ref={path} d={line(answered ? 1 : 0)} fill="none" stroke="currentColor" strokeWidth="20" />
        <circle data-dot cx="31" cy="88" r="12" fill="currentColor" />
      </svg>
    </span>
  );
}
