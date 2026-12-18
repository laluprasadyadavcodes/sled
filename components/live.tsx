"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const STOP_AFTER_MS = 20 * 60 * 1000;

/** Keeps a screen up to date while it is open. `every` is in seconds. */
export function Live({ every }: { every: number }) {
  const router = useRouter();
  useEffect(() => {
    const started = Date.now();
    const timer = setInterval(() => {
      if (Date.now() - started > STOP_AFTER_MS) clearInterval(timer);
      else if (document.visibilityState === "visible") router.refresh();
    }, every * 1000);
    return () => clearInterval(timer);
  }, [router, every]);
  return null;
}
