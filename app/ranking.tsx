"use client";

import { useEffect, useRef, useState } from "react";

type Metric = "visits" | "signups";
const PLACES = [
  { place: "X", visits: 210, signups: 2 },
  { place: "r/webdev", visits: 140, signups: 14 },
  { place: "Discord server A", visits: 40, signups: 6 },
  { place: "WhatsApp group", visits: 18, signups: 3 },
];

/** Starts in order of visits, then re-sorts by signups: X falls from first to last. */
export function Ranking() {
  const list = useRef<HTMLDivElement>(null);
  const [metric, setMetric] = useState<Metric>("visits");
  const order = [...PLACES].sort((a, b) => b[metric] - a[metric]);

  useEffect(() => {
    if (!list.current) return;
    let timer: ReturnType<typeof setTimeout>;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        timer = setTimeout(() => setMetric("signups"), 1100);
      },
      { threshold: 0.7 },
    );
    seen.observe(list.current);
    return () => {
      seen.disconnect();
      clearTimeout(timer);
    };
  }, []);

  return (
    <section className="wrap ranking" aria-labelledby="ranking-title">
      <h2 id="ranking-title" className="big t1">
        X sent the most people. Almost <span className="hl">none</span> stayed.
      </h2>
      <div ref={list}>
        <div className="rank-row rank-head">
          <span>Sort by</span>
          {(["visits", "signups"] as const).map((m) => (
            <button key={m} type="button" className="act" aria-pressed={metric === m} onClick={() => setMetric(m)}>
              {m === "visits" ? "visited" : "signed up"}
            </button>
          ))}
        </div>
        <ul className="rank-list">
          {PLACES.map((p) => {
            const rank = order.indexOf(p);
            return (
              <li key={p.place} className="rank-row big" style={{ transform: `translateY(${rank * 100}%)` }}>
                <span>{p.place}</span>
                <span className="text-visited">
                  <span className={metric === "visits" && rank === 0 ? "hl" : ""}>{p.visits}</span>
                  <span className="sr-only"> visits,</span>
                </span>
                <span className="text-link">
                  <span className={metric === "signups" && rank === 0 ? "hl" : ""}>{p.signups}</span>
                  <span className="sr-only"> signups</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      <p>Sample data</p>
    </section>
  );
}
