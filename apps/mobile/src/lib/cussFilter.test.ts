/**
 * Tests of the cuss filter's rule and of its list, by the cases of
 * `docs/specs/006-cuss-filter.md`. The reader's choice, and cases 4, 5, 12
 * and 13, are tested in `cussFilterChoice.test.ts`.
 *
 * The cases use made-up words in place of the spec's: "zorp" stands for its
 * first listed word, "blim" for its second, and "z0rp" for its entry with a
 * digit. Only the last test loads the real list, and it states nothing of the
 * list's words.
 *
 * Case 6 (a user with no room) has no test: with no room there is no message
 * to draw. Case 15 (a poll's question) is held here through `pollAsShown`,
 * the rule the polls panel draws a poll by.
 *
 * Characters outside ASCII are written as code points, so that the file holds
 * no character a reader cannot see.
 */

import { describe, expect, it } from "vitest";
import {
  HIDDEN_CHARACTER,
  SHOW_EVERYTHING,
  createWordHider,
  isUsableEntry,
  isWordCharacter,
} from "./cussFilter";
import { CUSS_LIST } from "./cussList";
import { pollAsShown } from "./polls";

/** The two-entry list of cases 7 to 13. */
const hide = createWordHider(["zorp", "blim"]);

/** The text of the code points `codes`. */
function chars(...codes: number[]): string {
  return String.fromCodePoint(...codes);
}

const FIRE = chars(0x1f525);
const E_ACUTE = chars(0xe9);
const E_CIRCUMFLEX_ACUTE = chars(0x1ebf);
const COMBINING_ACUTE = chars(0x301);
const SOFT_HYPHEN = chars(0xad);
const RIGHT_QUOTE = chars(0x2019);
const KEYCAP_ONE = chars(0x31, 0xfe0f, 0x20e3);
const BARE_KEYCAP_ONE = chars(0x31, 0x20e3);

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

  it("case 7: a word ends at punctuation, brackets and a hyphen", () => {
    expect(hide("zorp! (zorp) god-zorp")).toBe("****! (****) god-****");
  });

  it("case 8: nothing is worked out from an entry", () => {
    const text = "zorpest zorply zorp2 z@rp";
    expect(hide(text)).toBe(text);
  });

  it("case 9: an apostrophe and an underscore end a word", () => {
    expect(hide("zorp's")).toBe("****'s");
    expect(hide("zorp_it")).toBe("****_it");
    expect(hide(`zorp${RIGHT_QUOTE}s`)).toBe(`****${RIGHT_QUOTE}s`);
  });

  it("case 10: an emoji right after a word ends it and is kept", () => {
    expect(hide(`zorp${FIRE}`)).toBe(`****${FIRE}`);
    expect(hide(`${FIRE}zorp${FIRE}`)).toBe(`${FIRE}****${FIRE}`);
  });

  it("case 10: a keycap emoji right after a word ends it, its digit included", () => {
    expect(hide(`zorp${KEYCAP_ONE}`)).toBe(`****${KEYCAP_ONE}`);
    expect(hide(`zorp${BARE_KEYCAP_ONE}`)).toBe(`****${BARE_KEYCAP_ONE}`);
    expect(createWordHider(["z0rp"])(`z0rp${KEYCAP_ONE}`)).toBe(
      `****${KEYCAP_ONE}`,
    );
  });

  it("case 11: a Latin letter outside a to z is part of the word", () => {
    const text = `zorp${E_ACUTE}`;
    expect(hide(text)).toBe(text);
  });

  it("case 14: an entry may hold a digit", () => {
    expect(createWordHider(["z0rp"])("Z0RP it")).toBe("**** it");
  });

  it("case 15: a poll's question is shown with the listed word hidden", () => {
    const poll = {
      pollId: "1-1.1",
      question: "Is this zorp line worth it?",
      answers: [
        { text: "yes", count: 1 },
        { text: "no", count: 0 },
      ],
      creator: "m1",
      closesAtMs: 0,
      yourAnswer: null,
    };
    expect(pollAsShown(poll, hide).question).toBe(
      "Is this **** line worth it?",
    );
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
    expect(upper(`zorp${chars(0xc9)}`)).toBe(`zorp${chars(0xc9)}`);
  });

  it("hides no part of a word joined by a character a reader does not see as a break", () => {
    for (const joiner of [0xad, 0x200b, 0x200c, 0x200d, 0x2060, 0xfeff]) {
      const text = `pro${chars(joiner)}blim${chars(joiner)}ate`;
      expect(hide(text)).toBe(text);
    }
    const softened = `pro${SOFT_HYPHEN}blim${SOFT_HYPHEN}ate`;
    expect(hide(softened)).toBe(softened);
  });

  it("hides no part of a word with a combining mark or a Latin Extended Additional letter", () => {
    for (const text of [
      `zorp${COMBINING_ACUTE}`,
      `zorp${E_CIRCUMFLEX_ACUTE}`,
      `blim${chars(0x1e00)}`,
      `${chars(0x1eff)}zorp`,
    ]) {
      expect(hide(text)).toBe(text);
    }
  });

  it("hides a listed word with an invisible character before, after or inside it, keeping that character where it was", () => {
    for (const code of [0xad, 0x200b, 0x200c, 0x200d, 0x2060, 0xfeff]) {
      const mark = chars(code);
      expect(hide(`zorp${mark}`)).toBe(`****${mark}`);
      expect(hide(`${mark}zorp`)).toBe(`${mark}****`);
      expect(hide(`zo${mark}rp`)).toBe(`**${mark}**`);
      expect(hide(`a ${mark}zo${mark}rp${mark}!`)).toBe(
        `a ${mark}**${mark}**${mark}!`,
      );
    }
  });

  it("hides no part of a word with an IPA letter from U+0250 to U+02AF", () => {
    for (const code of [0x250, 0x259, 0x2af]) {
      const text = `blim${chars(code)}`;
      expect(hide(text)).toBe(text);
    }
  });

  it("ends a word at the multiplication and division signs", () => {
    expect(hide(`zorp${chars(0xd7)}zorp${chars(0xf7)}blim`)).toBe(
      `****${chars(0xd7)}****${chars(0xf7)}****`,
    );
  });

  it("ends a word at a letter of another alphabet", () => {
    expect(hide(`zorp${chars(0x436)}`)).toBe(`****${chars(0x436)}`);
  });

  it("leaves a word made only of invisible characters unchanged", () => {
    const text = `a ${chars(0x200b, 0xad, 0xfeff)} b`;
    expect(hide(text)).toBe(text);
  });

  it("hides a listed word followed by an invisible character and an emoji, keeping both", () => {
    expect(hide(`zorp${chars(0x200b)}${FIRE}`)).toBe(
      `****${chars(0x200b)}${FIRE}`,
    );
  });

  it("hides a listed word followed by an invisible character and a keycap, keeping the keycap whole", () => {
    expect(hide(`zorp${chars(0x200b)}${KEYCAP_ONE}`)).toBe(
      `****${chars(0x200b)}${KEYCAP_ONE}`,
    );
    expect(hide(`zorp${chars(0x2060)}${BARE_KEYCAP_ONE}`)).toBe(
      `****${chars(0x2060)}${BARE_KEYCAP_ONE}`,
    );
  });

  it("keeps a digit that is not a keycap in the word", () => {
    expect(hide(`zorp1${chars(0xfe0f)}`)).toBe(`zorp1${chars(0xfe0f)}`);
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

  it("keeps what an entry may hold narrower than what a word may hold", () => {
    expect(isUsableEntry(`zorp${E_ACUTE}`)).toBe(true);
    for (const code of [0x259, 0x300, 0x1ebf, 0xad, 0x200b, 0x2060, 0xfeff]) {
      expect(isUsableEntry(`zorp${chars(code)}`)).toBe(false);
    }
  });

  it("counts letters, digits, Latin letters and the invisible characters as word characters, and nothing else", () => {
    const word = [
      0x61, 0x7a, 0x41, 0x5a, 0x30, 0x39, 0xc0, 0xd6, 0xd8, 0xf6, 0xf8, 0x24f,
      0x250, 0x259, 0x2af, 0x300, 0x36f, 0x1e00, 0x1eff, 0xad, 0x200b, 0x200c,
      0x200d, 0x2060, 0xfeff,
    ];
    const notWord = [
      0x20, 0x27, 0x2d, 0x5f, 0x40, 0x5b, 0x2f, 0x3a, 0x60, 0x7b, 0xac, 0xae,
      0xbf, 0xd7, 0xf7, 0x2b0, 0x2ff, 0x370, 0x1dff, 0x1f00, 0x200a, 0x200e,
      0x205f, 0x2061, 0xfefe, 0xff00, 0x2019, 0xd83d, 0xfe0f, 0x20e3,
    ];
    expect(word.filter((code) => !isWordCharacter(code))).toEqual([]);
    expect(notWord.filter(isWordCharacter)).toEqual([]);
  });
});

describe("the cuss list", () => {
  it("has the spec's entries, each one usable and listed once, and the filter hides every one", () => {
    // Only counts are compared, so a failure never prints a word of the list.
    expect(CUSS_LIST.length).toBe(263);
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
    expect(missed.length).toBe(0);
  });
});
