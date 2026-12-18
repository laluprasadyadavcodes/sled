"use client";

/** Runs while the page loads, before the first paint. See the Next.js guide "preventing-flash-before-hydration". */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
