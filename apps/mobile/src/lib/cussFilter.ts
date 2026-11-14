/**
 * The cuss filter's rule: which words of a text are hidden from a reader who
 * has the filter on, and what they are shown in their place
 * (`docs/specs/006-cuss-filter.md`, rule 1 and defaults a and b).
 *
 * A word is a run of word characters: a to z in either case, 0 to 9, and the
 * Latin letters from U+00C0 to U+024F except U+00D7 and U+00F7. Every other
 * character ends a word: a space, every punctuation mark and symbol (the
 * apostrophe, the hyphen and the underscore among them), every emoji, a
 * combining mark, and the letters of other alphabets. A word is hidden when it
 * equals one entry of the list from its first character to its last, with A to
 * Z read as a to z; nothing is worked out from an entry. A hidden word becomes
 * one asterisk for each of its characters, and nothing else in the text moves.
 *
 * Every word character is one UTF-16 code unit, so a word's length in code
 * units is its length in characters, and a surrogate pair (an emoji) is never
 * inside a word.
 *
 * It is a choice about what one reader sees, and not a protection: it never
 * changes what is sent, and it reads nothing but the text and the list handed
 * in. It imports nothing from React Native or Expo.
 *
 * Owns: what counts as a word, what matches an entry, and how a hidden word is
 * shown.
 */

/** The character a hidden word's characters are each shown as. */
export const HIDDEN_CHARACTER = "*";

const CODE_0 = 0x30;
const CODE_9 = 0x39;
const CODE_UPPER_A = 0x41;
const CODE_UPPER_Z = 0x5a;
const CODE_LOWER_A = 0x61;
const CODE_LOWER_Z = 0x7a;
const LATIN_FIRST = 0xc0;
const LATIN_LAST = 0x24f;
const MULTIPLICATION_SIGN = 0xd7;
const DIVISION_SIGN = 0xf7;
const UPPER_TO_LOWER = CODE_LOWER_A - CODE_UPPER_A;

/** Whether the UTF-16 code unit `code` is part of a word under rule 1a and default a. */
export function isWordCharacter(code: number): boolean {
  return (
    (code >= CODE_LOWER_A && code <= CODE_LOWER_Z) ||
    (code >= CODE_UPPER_A && code <= CODE_UPPER_Z) ||
    (code >= CODE_0 && code <= CODE_9) ||
    (code >= LATIN_FIRST &&
      code <= LATIN_LAST &&
      code !== MULTIPLICATION_SIGN &&
      code !== DIVISION_SIGN)
  );
}

/** `word` with A to Z made a to z and every other character as it is (default b). */
function foldCapitals(word: string): string {
  let folded = "";
  for (let i = 0; i < word.length; i += 1) {
    const code = word.charCodeAt(i);
    folded +=
      code >= CODE_UPPER_A && code <= CODE_UPPER_Z
        ? String.fromCharCode(code + UPPER_TO_LOWER)
        : word.charAt(i);
  }
  return folded;
}

/** Whether `entry` could ever match a whole word: it is not empty, holds no A to Z, and is made only of word characters. */
export function isUsableEntry(entry: string): boolean {
  if (entry.length === 0) {
    return false;
  }
  for (let i = 0; i < entry.length; i += 1) {
    const code = entry.charCodeAt(i);
    if (
      !isWordCharacter(code) ||
      (code >= CODE_UPPER_A && code <= CODE_UPPER_Z)
    ) {
      return false;
    }
  }
  return true;
}

/** A text as one reader with the filter on is shown it. */
export type WordHider = (text: string) => string;

/**
 * The rule for the list `entries`: a function that gives a text with every
 * whole word that matches an entry hidden.
 *
 * An entry that `isUsableEntry` refuses could never match a whole word
 * (default g) and is ignored. A text with nothing to hide is returned as the
 * same string.
 */
export function createWordHider(entries: readonly string[]): WordHider {
  const listed = new Set(entries.filter(isUsableEntry));
  return (text) => {
    let shown = "";
    // Where the text not yet copied into `shown` starts.
    let copiedTo = 0;
    let i = 0;
    while (i < text.length) {
      if (!isWordCharacter(text.charCodeAt(i))) {
        i += 1;
        continue;
      }
      const start = i;
      while (i < text.length && isWordCharacter(text.charCodeAt(i))) {
        i += 1;
      }
      if (listed.has(foldCapitals(text.slice(start, i)))) {
        shown +=
          text.slice(copiedTo, start) + HIDDEN_CHARACTER.repeat(i - start);
        copiedTo = i;
      }
    }
    return copiedTo === 0 ? text : shown + text.slice(copiedTo);
  };
}

/** The rule with the filter off: every text is shown as it was sent (rule 2). */
export const SHOW_EVERYTHING: WordHider = (text) => text;
