import { describe, expect, it } from "vitest";
import { assignColours, sortPlaces } from "./places";

const sample = [
  { place_key: "x", place: "X", posts: 8, visits: 210, signups: 2 },
  { place_key: "whatsapp group", place: "WhatsApp group", posts: 1, visits: 18, signups: 3 },
  { place_key: "r/webdev", place: "r/webdev", posts: 1, visits: 140, signups: 14 },
  { place_key: "discord server a", place: "Discord server A", posts: 2, visits: 40, signups: 6 },
];

describe("sortPlaces", () => {
  it("B2: sample order is r/webdev, Discord server A, WhatsApp group, X", () => {
    expect(sortPlaces(sample).map((r) => r.place)).toEqual([
      "r/webdev",
      "Discord server A",
      "WhatsApp group",
      "X",
    ]);
  });

  it("B3: equal signups, more visits first", () => {
    const rows = [
      { place_key: "a", place: "a", posts: 1, visits: 5, signups: 2 },
      { place_key: "b", place: "b", posts: 1, visits: 9, signups: 2 },
    ];
    expect(sortPlaces(rows).map((r) => r.place)).toEqual(["b", "a"]);
  });
});

describe("assignColours", () => {
  it("gives colours in first-use order and repeats after seven", () => {
    const keys = ["a", "b", "a", "c", "d", "e", "f", "g", "h"];
    const c = assignColours(keys);
    expect(c.get("a")?.name).toBe("vermilion");
    expect(c.get("b")?.name).toBe("saffron");
    expect(c.get("c")?.name).toBe("white");
    expect(c.get("d")?.name).toBe("navy");
    expect(c.get("h")?.name).toBe("vermilion");
  });
});
