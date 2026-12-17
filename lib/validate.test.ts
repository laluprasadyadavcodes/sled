import { describe, expect, it } from "vitest";
import { checkCampaign, checkPlace, isUuid } from "./validate";

describe("checkCampaign (C1, C2)", () => {
  it("accepts a name and https address", () => {
    const r = checkCampaign("  Launch week ", "https://myapp.com");
    expect(r).toEqual({ ok: true, value: { name: "Launch week", url: "https://myapp.com/" } });
  });

  it.each([
    ["", "https://myapp.com", "name"],
    ["   ", "https://myapp.com", "name"],
    ["x".repeat(81), "https://myapp.com", "name"],
    ["Launch", "myapp", "url"],
    ["Launch", "javascript:alert(1)", "url"],
    ["Launch", "ftp://myapp.com", "url"],
    ["Launch", "https://myapp", "url"],
    ["Launch", "", "url"],
  ])("refuses %j / %j with a message for %s", (name, url, field) => {
    const r = checkCampaign(name, url);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors[field as "name" | "url"]).toBeTruthy();
  });

  it("refuses values that are not text", () => {
    expect(checkCampaign(null, 5).ok).toBe(false);
  });
});

describe("checkPlace", () => {
  it("trims and squeezes spaces", () => {
    expect(checkPlace("  Discord   server A ")).toEqual({ ok: true, place: "Discord server A" });
  });
  it("refuses empty and long places", () => {
    expect(checkPlace(" ").ok).toBe(false);
    expect(checkPlace("x".repeat(81)).ok).toBe(false);
  });
  it("keeps HTML as plain text (shown escaped by React, L3)", () => {
    expect(checkPlace("<img src=x onerror=alert(1)>")).toEqual({
      ok: true,
      place: "<img src=x onerror=alert(1)>",
    });
  });
});

describe("isUuid", () => {
  it("knows a uuid", () => {
    expect(isUuid("3f2b8c1e-1d2a-4c3b-9e8f-0a1b2c3d4e5f")).toBe(true);
    expect(isUuid("not-a-uuid")).toBe(false);
    expect(isUuid(42)).toBe(false);
  });
});
