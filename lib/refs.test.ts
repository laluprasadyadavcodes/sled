import { describe, expect, test } from "vitest";
import { addRefToUrl, createRef, nextRef, refBase, type InsertResult } from "./refs";

describe("refBase and nextRef", () => {
  test("R1: r/webdev becomes webdev-1, then webdev-2", () => {
    expect(nextRef(refBase("r/webdev"), [])).toBe("webdev-1");
    expect(nextRef(refBase("r/webdev"), ["webdev-1"])).toBe("webdev-2");
  });

  test("R2: Discord server A becomes discord-server-a-1", () => {
    expect(nextRef(refBase("Discord server A"), [])).toBe("discord-server-a-1");
  });

  test("R3: only a-z, 0-9 and single dashes", () => {
    const ref = nextRef(refBase("Ünïcode  & friends!"), []);
    expect(ref).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  test("R4: a place with no latin letters becomes post-1", () => {
    expect(nextRef(refBase("日本語"), [])).toBe("post-1");
  });

  test("leading @, # and mixed case are handled", () => {
    expect(refBase(" R/WebDev ")).toBe("webdev");
    expect(refBase("@levelsio")).toBe("levelsio");
    expect(refBase("#buildinpublic")).toBe("buildinpublic");
  });

  test("the base is cut to 40 characters with no dash at the end", () => {
    const base = refBase("a".repeat(39) + " bbb");
    expect(base).toBe("a".repeat(39));
    expect(refBase("x".repeat(100))).toHaveLength(40);
  });

  test("deleted refs still count, and other places do not", () => {
    expect(nextRef("webdev", ["webdev-1", "webdev-3", "webdev-pro-9", "post-7"])).toBe("webdev-4");
  });

  test("every ref fits the database rule", () => {
    for (const place of ["r/webdev", "日本語", "!!!", "x".repeat(200), "Hacker News"]) {
      expect(nextRef(refBase(place), ["post-99"])).toMatch(/^[a-z0-9-]{1,60}$/);
    }
  });
});

describe("addRefToUrl", () => {
  test("R5: keeps the query and the # part", () => {
    expect(addRefToUrl("https://myapp.com/start?plan=pro#top", "webdev-1")).toBe(
      "https://myapp.com/start?plan=pro&ref=webdev-1#top",
    );
  });

  test("a plain address gets ?ref=", () => {
    expect(addRefToUrl("https://myapp.com", "webdev-1")).toBe("https://myapp.com/?ref=webdev-1");
  });
});

describe("createRef", () => {
  // A stand-in for the links table: it refuses a ref that is already saved,
  // like the database's unique (campaign_id, ref) rule.
  function fakeTable() {
    const saved = new Set<string>();
    return {
      saved,
      insert: async (ref: string): Promise<InsertResult> => {
        await Promise.resolve();
        if (saved.has(ref)) return "taken";
        saved.add(ref);
        return "ok";
      },
    };
  }

  test("R6: two links for one place at the same moment get different refs", async () => {
    const table = fakeTable();
    // Both read the same list before either saves.
    const [a, b] = await Promise.all([
      createRef("r/webdev", [], table.insert),
      createRef("r/webdev", [], table.insert),
    ]);
    expect(new Set([a, b])).toEqual(new Set(["webdev-1", "webdev-2"]));
    expect(table.saved.size).toBe(2);
  });

  test("gives up after five taken refs", async () => {
    const alwaysTaken = async (): Promise<InsertResult> => "taken";
    await expect(createRef("r/webdev", [], alwaysTaken)).rejects.toThrow("try again");
  });
});
