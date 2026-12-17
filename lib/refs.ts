// Turns a place such as "r/webdev" into a ref such as "webdev-1",
// and adds a ref to the developer's project URL.
// The rules are in docs/architecture.md, "Making a ref".

const MAX_BASE_LENGTH = 40;
const MAX_ATTEMPTS = 5;

/** "r/webdev" -> "webdev", "Discord server A" -> "discord-server-a", "日本語" -> "post". */
export function refBase(place: string): string {
  const base = place
    .trim()
    .toLowerCase()
    .replace(/^(r\/|@|#)/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX_BASE_LENGTH)
    .replace(/-+$/, "");
  return base || "post";
}

/**
 * The next ref for a base: one more than the highest number already used
 * for that base in the campaign. `usedRefs` must include deleted links.
 */
export function nextRef(base: string, usedRefs: readonly string[]): string {
  const pattern = new RegExp(`^${base}-(\\d+)$`);
  let highest = 0;
  for (const ref of usedRefs) {
    const match = pattern.exec(ref);
    if (match) highest = Math.max(highest, Number(match[1]));
  }
  return `${base}-${highest + 1}`;
}

/** Adds ?ref= to a URL, keeping its other query values and its # part. */
export function addRefToUrl(url: string, ref: string): string {
  const result = new URL(url);
  result.searchParams.set("ref", ref);
  return result.toString();
}

export type InsertResult = "ok" | "taken";

/**
 * Picks a ref and saves it. If someone else saved the same ref at the same
 * moment, `insert` reports "taken" and the next number is tried, up to five times.
 */
export async function createRef(
  place: string,
  usedRefs: readonly string[],
  insert: (ref: string) => Promise<InsertResult>,
): Promise<string> {
  const base = refBase(place);
  const used = [...usedRefs];
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const ref = nextRef(base, used);
    if ((await insert(ref)) === "ok") return ref;
    used.push(ref);
  }
  throw new Error(`Could not create a link for "${place}". Please try again.`);
}
