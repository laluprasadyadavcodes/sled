// Place colours and table order, from docs/design.md ("Colour" and "Dashboard").

export const THREAD_COLOURS = [
  { name: "vermilion", hex: "#FF3D1C" },
  { name: "saffron", hex: "#FFC21A" },
  { name: "white", hex: "#FFFFFF" },
  { name: "navy", hex: "#0F2A5C" },
  // Proposed extra colours, not yet approved by the owner (Q5).
  { name: "pink", hex: "#F08FB4" },
  { name: "green", hex: "#1F7A55" },
  { name: "brown", hex: "#7A3B22" },
] as const;

/** Colours go to places in the order they were first used, then repeat. */
export function assignColours(placeKeysInFirstUseOrder: readonly string[]) {
  const colours = new Map<string, (typeof THREAD_COLOURS)[number]>();
  for (const key of placeKeysInFirstUseOrder) {
    if (!colours.has(key)) {
      colours.set(key, THREAD_COLOURS[colours.size % THREAD_COLOURS.length]);
    }
  }
  return colours;
}

export type PlaceRow = {
  place_key: string;
  place: string;
  posts: number;
  visits: number;
  signups: number;
};

/** Most signups first, then most visits, then by name. */
export function sortPlaces<T extends PlaceRow>(rows: readonly T[]): T[] {
  return [...rows].sort(
    (a, b) =>
      b.signups - a.signups || b.visits - a.visits || a.place_key.localeCompare(b.place_key),
  );
}
