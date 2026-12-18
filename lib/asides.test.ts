import { describe, expect, it } from "vitest";
import { opinionOn, readRef, replyToRef } from "./asides";

describe("readRef", () => {
  it("reads a normal ref", () => {
    expect(readRef("?utm=a&ref=HackerNews-1")).toBe("hackernews-1");
  });
  it("ignores missing, long and unsafe refs", () => {
    expect(readRef("")).toBeNull();
    expect(readRef("?ref=")).toBeNull();
    expect(readRef("?ref=" + "a".repeat(41))).toBeNull();
    expect(readRef("?ref=<b>hi</b>")).toBeNull();
    expect(readRef("?ref=buy now")).toBeNull();
  });
});

it("replyToRef ignores the post number", () => {
  expect(replyToRef("mom-2")).toBe(replyToRef("mom"));
  expect(replyToRef("webdev-1")).toContain("the post you came from");
});

it("opinionOn only knows a few places", () => {
  expect(opinionOn(" LinkedIn ")).toBe("Agree?");
  expect(opinionOn("xylophone club")).toBeNull();
});
