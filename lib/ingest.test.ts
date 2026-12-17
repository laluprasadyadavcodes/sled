import { describe, expect, it } from "vitest";
import { parseBeacon, readBeacon } from "./ingest";

const campaign = "3f2b8c1e-1d2a-4c3b-9e8f-0a1b2c3d4e5f";
const visitor = "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d";

describe("parseBeacon (I4)", () => {
  it("accepts a good body", () => {
    expect(parseBeacon(JSON.stringify({ campaign, ref: "webdev-1", visitor }))).toEqual({
      campaign,
      ref: "webdev-1",
      visitor,
    });
  });

  it.each([
    ["broken JSON", "{nope"],
    ["an array", "[]"],
    ["null", "null"],
    ["a number campaign", JSON.stringify({ campaign: 5, ref: "a-1", visitor })],
    ["a bad uuid", JSON.stringify({ campaign: "x", ref: "a-1", visitor })],
    ["an upper-case ref", JSON.stringify({ campaign, ref: "Web-1", visitor })],
    ["a ref with spaces", JSON.stringify({ campaign, ref: "a b", visitor })],
    ["a missing visitor", JSON.stringify({ campaign, ref: "a-1" })],
    ["over 1 KB", JSON.stringify({ campaign, ref: "a-1", visitor, pad: "x".repeat(1100) })],
  ])("refuses %s", (_name, text) => {
    expect(parseBeacon(text)).toBeNull();
  });
});

describe("readBeacon", () => {
  it("refuses a declared body over 1 KB without reading it", async () => {
    const req = new Request("http://x/api/visit", {
      method: "POST",
      headers: { "content-length": "5000" },
      body: "x",
    });
    expect(await readBeacon(req)).toBeNull();
  });
});
