// Table order, from docs/design.md ("Dashboard").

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
