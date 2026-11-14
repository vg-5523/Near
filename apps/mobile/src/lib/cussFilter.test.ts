/**
 * Tests of the cuss filter's rule and of its list, by the cases of
 * `docs/specs/006-cuss-filter.md`.
 *
 * The cases use made-up words in place of the spec's: "zorp" stands for its
 * first listed word, "blim" for its second, and "z0rp" for its entry with a
 * digit. Only the last test loads the real list, and it states nothing of the
 * list's words.
 */

import { describe, expect, it } from "vitest";
import {
  HIDDEN_CHARACTER,
  SHOW_EVERYTHING,
  createWordHider,
  isUsableEntry,
  isWordCharacter,
} from "./cussFilter";
import {
  FILTER_DEFAULT_IS_ON,
  filterChoiceFrom,
  storedFilterChoice,
} from "./cussFilterChoice";
import { CUSS_LIST } from "./cussList";

/** The two-entry list of cases 7 to 13. */
const hide = createWordHider(["zorp", "blim"]);

const FIRE = String.fromCodePoint(0x1f525);
const E_ACUTE = String.fromCharCode(0xe9);
const COMBINING_ACUTE = String.fromCharCode(0x301);

describe("006 cuss filter cases", () => {
  it("case 1: hides a listed word in capitals and leaves the rest", () => {
    expect(hide("ZORP that's loud")).toBe("**** that's loud");
  });

  it("case 2: with the filter off, a message is shown unchanged", () => {
    const text = "zorp that's loud";
    expect(SHOW_EVERYTHING(text)).toBe(text);
  });

  it("case 3: hides no listed word inside a longer word", () => {
    expect(hide("problimate starts now")).toBe("problimate starts now");
    expect(hide("blimp zorpy azorp")).toBe("blimp zorpy azorp");
  });

  it("case 4: each reader's choice changes only what that reader is shown", () => {
    const text = "a zorp message";
    const readers = Array.from({ length: 100 }, (_, i) =>
      i < 60 ? hide : SHOW_EVERYTHING,
    );
    const shown = readers.map((rule) => rule(text));
    expect(shown.filter((one) => one === "a **** message")).toHaveLength(60);
    expect(shown.filter((one) => one === text)).toHaveLength(40);
  });

  it("case 5: a stored choice of off is read back as off", () => {
    expect(filterChoiceFrom(storedFilterChoice(false))).toBe(false);
    expect(filterChoiceFrom(storedFilterChoice(true))).toBe(true);
  });

  it("case 7: a word ends at punctuation, brackets and a hyphen", () => {
    expect(hide("zorp! (zorp) god-zorp")).toBe("****! (****) god-****");
  });

  it("case 8: nothing is worked out from an entry", () => {
    const text = "zorped zorpit zorp2 z@rp";
    expect(hide(text)).toBe(text);
  });

  it("case 9: an apostrophe and an underscore end a word", () => {
    expect(hide("zorp's")).toBe("****'s");
    expect(hide("zorp_it")).toBe("****_it");
    expect(hide("zorp’s")).toBe("****’s");
  });

  it("case 10: an emoji right after a word ends it and is kept", () => {
    expect(hide(`zorp${FIRE}`)).toBe(`****${FIRE}`);
    expect(hide(`${FIRE}zorp${FIRE}`)).toBe(`${FIRE}****${FIRE}`);
  });

  it("case 11: a Latin letter outside a to z is part of the word", () => {
    const text = `zorp${E_ACUTE}`;
    expect(hide(text)).toBe(text);
  });

  it("case 12: the filter starts on", () => {
    expect(FILTER_DEFAULT_IS_ON).toBe(true);
    expect(filterChoiceFrom(null)).toBe(true);
  });

  it("case 13: switching the rule changes every message drawn with it, both ways", () => {
    const messages = ["zorp one", "two zorp", "three zorp three"];
    expect(messages.map(hide)).toEqual([
      "**** one",
      "two ****",
      "three **** three",
    ]);
    expect(messages.map(SHOW_EVERYTHING)).toEqual(messages);
  });

  it("case 14: an entry may hold a digit", () => {
    expect(createWordHider(["z0rp"])("Z0RP it")).toBe("**** it");
  });
});

describe("the whole-word rule", () => {
  it("hides a message that is only a listed word", () => {
    expect(hide("zorp")).toBe("****");
    expect(hide("Blim")).toBe("****");
  });

  it("hides a word at the start and at the end", () => {
    expect(hide("zorp in the middle blim")).toBe("**** in the middle ****");
  });

  it("ignores capitals in any mix", () => {
    expect(hide("Zorp zOrP ZORP")).toBe("**** **** ****");
  });

  it("keeps every space, line break and mark as it was", () => {
    expect(hide('  zorp\n\t"blim"... zorp?!')).toBe(
      '  ****\n\t"****"... ****?!',
    );
  });

  it("hides words next to each other, and repeats", () => {
    expect(hide("zorp zorp,blim.zorp")).toBe("**** ****,****.****");
  });

  it("does not fold capitals outside a to z", () => {
    const upper = createWordHider([`zorp${E_ACUTE}`]);
    expect(upper(`ZORP${E_ACUTE}`)).toBe("*****");
    expect(upper(`zorp${String.fromCharCode(0xc9)}`)).toBe(
      `zorp${String.fromCharCode(0xc9)}`,
    );
  });

  it("ends a word at a combining mark, which is not a Latin letter", () => {
    expect(hide(`zorp${COMBINING_ACUTE}`)).toBe(`****${COMBINING_ACUTE}`);
  });

  it("ends a word at the multiplication and division signs", () => {
    expect(hide("zorp×zorp÷blim")).toBe("****×****÷****");
  });

  it("ends a word at a letter of another alphabet", () => {
    expect(hide("zorpж")).toBe("****ж");
  });

  it("returns the same string when nothing is hidden", () => {
    const text = "nothing listed here";
    expect(hide(text)).toBe(text);
  });

  it("keeps a long message's length, hiding every listed word in it", () => {
    const text = "a zorp b ".repeat(200);
    const shown = hide(text);
    expect(shown).toHaveLength(text.length);
    expect(shown).not.toContain("zorp");
    expect(shown.split("****")).toHaveLength(201);
  });

  it("ignores an entry that could never be a whole word", () => {
    expect(isUsableEntry("zo rp")).toBe(false);
    expect(isUsableEntry("zo-rp")).toBe(false);
    expect(isUsableEntry("Zorp")).toBe(false);
    expect(isUsableEntry("")).toBe(false);
    expect(createWordHider(["zo-rp"])("zo-rp")).toBe("zo-rp");
  });

  it("counts the letters, digits and Latin letters as word characters, and nothing else", () => {
    const word = [0x61, 0x7a, 0x41, 0x5a, 0x30, 0x39];
    const latin = [0xc0, 0xd6, 0xd8, 0xf6, 0xf8, 0x24f];
    const notWord = [
      0x20, 0x27, 0x2d, 0x5f, 0x40, 0x2f, 0x3a, 0x60, 0x7b, 0xbf, 0xd7, 0xf7,
      0x250, 0x2019, 0xd83d,
    ];
    expect(word.every(isWordCharacter)).toBe(true);
    expect(latin.every(isWordCharacter)).toBe(true);
    expect(notWord.some(isWordCharacter)).toBe(false);
  });

  it("reads a stored value it does not know as the default", () => {
    expect(filterChoiceFrom("maybe")).toBe(FILTER_DEFAULT_IS_ON);
  });
});

describe("the cuss list", () => {
  it("has the spec's entries, each one usable and listed once, and the filter hides every one", () => {
    expect(CUSS_LIST.length).toBe(305);
    expect(new Set(CUSS_LIST).size).toBe(CUSS_LIST.length);
    expect(CUSS_LIST.filter((entry) => !isUsableEntry(entry)).length).toBe(0);
    const lengths = CUSS_LIST.map((entry) => entry.length);
    expect(Math.min(...lengths)).toBe(2);
    expect(Math.max(...lengths)).toBe(13);
    const withDigit = CUSS_LIST.filter((entry) => /[0-9]/u.test(entry));
    expect(withDigit.length).toBe(5);
    const real = createWordHider(CUSS_LIST);
    const missed = CUSS_LIST.filter(
      (entry) =>
        real(`(${entry.toUpperCase()})`) !==
        `(${HIDDEN_CHARACTER.repeat(entry.length)})`,
    );
    // Only a count is reported, so a failure never prints a word of the list.
    expect(missed.length).toBe(0);
  });
});
