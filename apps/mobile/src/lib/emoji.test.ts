import { describe, expect, it } from "vitest";
import {
  EMOJI_GROUPS,
  emojiName,
  findEmoji,
  QUICK_EMOJI,
  rowsOf,
} from "./emoji";

const found = (search: string) =>
  findEmoji(search)?.map(({ emoji }) => emoji) ?? null;

describe("the list of emoji", () => {
  it("has all nine groups, each emoji once and none in a skin tone", () => {
    expect(EMOJI_GROUPS.map(({ group }) => group)).toEqual([
      "faces",
      "people",
      "animals",
      "food",
      "places",
      "activities",
      "objects",
      "symbols",
      "flags",
    ]);
    const all = EMOJI_GROUPS.flatMap(({ emojis }) => emojis);
    expect(all).toHaveLength(1_870);
    expect(new Set(all.map(({ emoji }) => emoji)).size).toBe(all.length);
    expect(all.some(({ emoji }) => /[\u{1F3FB}-\u{1F3FF}]/u.test(emoji))).toBe(
      false,
    );
  });

  it("has each of the six offered first, under the same name", () => {
    for (const { emoji, name } of QUICK_EMOJI) {
      expect(emojiName(emoji)).toBe(name);
    }
    expect(emojiName("👍🏽")).toBe("👍🏽");
  });
});

describe("findEmoji", () => {
  it("finds nothing to search for in an empty search", () => {
    expect(findEmoji("  ")).toBe(null);
  });

  it("finds by the beginning of a word of the name first, then by any of its words", () => {
    expect(found("pizza")).toEqual(["🍕"]);
    expect(found("THUMBS d")).toEqual(["👎"]);
    const lol = found("lol") ?? [];
    expect(lol).toContain("😂");
    const love = found("love") ?? [];
    expect(love.indexOf("💌")).toBeLessThan(love.indexOf("❤️"));
    const fire = found("fire") ?? [];
    expect(fire[0]).toBe("❤️‍🔥");
    expect(fire).toContain("🔥");
    expect(found("zzzz")).toEqual([]);
  });

  it("offers an emoji typed on the phone's own keyboard, in a skin tone too", () => {
    expect(found(" 👍🏽 ")).toEqual(["👍🏽"]);
    expect(findEmoji("🍕")).toMatchObject([{ emoji: "🍕", name: "pizza" }]);
    expect(found("❤️")).toEqual(["❤️"]);
    expect(found("你好")).toEqual([]);
  });
});

describe("rowsOf", () => {
  it("sets them out in full rows with the rest in the last", () => {
    expect(rowsOf(QUICK_EMOJI, 4).map((row) => row.length)).toEqual([4, 2]);
    expect(rowsOf([], 4)).toEqual([]);
  });
});
