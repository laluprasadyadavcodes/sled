import { Mark } from "./mark";

/** A headline that asks something, ending in Sled's mark. Write it without the "?". */
export function Question({ children }: { children: string }) {
  const lastWordStart = children.lastIndexOf(" ") + 1;
  return (
    <>
      {children.slice(0, lastWordStart)}
      {/* Keeps the mark on the same line as the last word. */}
      <span className="whitespace-nowrap">
        {children.slice(lastWordStart)}
        <span className="ml-[0.03em] text-link">
          <Mark />
        </span>
      </span>
    </>
  );
}
