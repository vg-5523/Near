/**
 * The cuss filter's rule: which words of a text are hidden from a reader who
 * has the filter on, and what they are shown in their place
 * (`docs/specs/006-cuss-filter.md`, rule 1 and defaults a and b).
 *
 * A word is a run of word characters: a to z in either case, 0 to 9, the
 * Latin letters from U+00C0 to U+024F except U+00D7 and U+00F7, the letters
 * U+0250 to U+02AF, the combining marks U+0300 to U+036F, the Latin letters
 * U+1E00 to U+1EFF, and the invisible characters: the soft hyphen U+00AD and
 * the zero-width characters U+200B to U+200D, U+2060 and U+FEFF. An invisible
 * character is transparent: it does not end a word, it is left out when the
 * word is compared with the list, and it stays where it is when the word is
 * hidden, so what a reader sees does not move. Every other character ends a
 * word: a space, every punctuation mark and symbol (the apostrophe, the hyphen
 * and the underscore among them), every emoji, and the letters of other
 * alphabets. A digit that begins a keycap emoji (followed by U+20E3, or by
 * U+FE0F and U+20E3) is part of the emoji and ends a word too.
 *
 * A word is hidden when it equals one entry of the list from its first
 * character to its last, with A to Z read as a to z; nothing is worked out
 * from an entry. An entry may hold only a to z, 0 to 9 and U+00C0 to U+024F
 * (`isUsableEntry`), so a hidden word holds only those and invisible
 * characters, each one UTF-16 code unit, and each of its visible characters
 * becomes one asterisk. Nothing else in the text moves. A surrogate pair (an
 * emoji) is never inside a word.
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
const IPA_FIRST = 0x250;
const IPA_LAST = 0x2af;
const COMBINING_FIRST = 0x300;
const COMBINING_LAST = 0x36f;
const LATIN_ADDITIONAL_FIRST = 0x1e00;
const LATIN_ADDITIONAL_LAST = 0x1eff;
const SOFT_HYPHEN = 0xad;
const ZERO_WIDTH_SPACE = 0x200b;
const ZERO_WIDTH_JOINER = 0x200d;
const WORD_JOINER = 0x2060;
const ZERO_WIDTH_NO_BREAK_SPACE = 0xfeff;
const VARIATION_SELECTOR_16 = 0xfe0f;
const COMBINING_KEYCAP = 0x20e3;
const UPPER_TO_LOWER = CODE_LOWER_A - CODE_UPPER_A;

function isDigit(code: number): boolean {
  return code >= CODE_0 && code <= CODE_9;
}

/** Whether `code` is a character an entry may hold: a to z, A to Z, 0 to 9, or a Latin letter from U+00C0 to U+024F. */
function isEntryCharacter(code: number): boolean {
  return (
    (code >= CODE_LOWER_A && code <= CODE_LOWER_Z) ||
    (code >= CODE_UPPER_A && code <= CODE_UPPER_Z) ||
    isDigit(code) ||
    (code >= LATIN_FIRST &&
      code <= LATIN_LAST &&
      code !== MULTIPLICATION_SIGN &&
      code !== DIVISION_SIGN)
  );
}

/** Whether `code` is an invisible character, which is part of a word but left out when it is compared. */
function isInvisible(code: number): boolean {
  return (
    code === SOFT_HYPHEN ||
    (code >= ZERO_WIDTH_SPACE && code <= ZERO_WIDTH_JOINER) ||
    code === WORD_JOINER ||
    code === ZERO_WIDTH_NO_BREAK_SPACE
  );
}

/** Whether the UTF-16 code unit `code` is part of a word under rule 1a and default a, wherever it stands. */
export function isWordCharacter(code: number): boolean {
  return (
    isEntryCharacter(code) ||
    (code >= IPA_FIRST && code <= IPA_LAST) ||
    (code >= COMBINING_FIRST && code <= COMBINING_LAST) ||
    (code >= LATIN_ADDITIONAL_FIRST && code <= LATIN_ADDITIONAL_LAST) ||
    isInvisible(code)
  );
}

/** Whether the code unit at `index` of `text` is part of a word: a word character that is not a keycap emoji's digit. */
function isWordAt(text: string, index: number): boolean {
  const code = text.charCodeAt(index);
  if (!isWordCharacter(code)) {
    return false;
  }
  if (!isDigit(code)) {
    return true;
  }
  const next = text.charCodeAt(index + 1);
  return !(
    next === COMBINING_KEYCAP ||
    (next === VARIATION_SELECTOR_16 &&
      text.charCodeAt(index + 2) === COMBINING_KEYCAP)
  );
}

/** `word` as it is compared with the list: invisible characters left out, A to Z made a to z, and every other character as it is (default b). */
function comparedForm(word: string): string {
  let compared = "";
  for (let i = 0; i < word.length; i += 1) {
    const code = word.charCodeAt(i);
    if (isInvisible(code)) {
      continue;
    }
    compared +=
      code >= CODE_UPPER_A && code <= CODE_UPPER_Z
        ? String.fromCharCode(code + UPPER_TO_LOWER)
        : word.charAt(i);
  }
  return compared;
}

/** `word` hidden: each visible character an asterisk, each invisible one where it was. */
function hiddenForm(word: string): string {
  let hidden = "";
  for (let i = 0; i < word.length; i += 1) {
    hidden += isInvisible(word.charCodeAt(i))
      ? word.charAt(i)
      : HIDDEN_CHARACTER;
  }
  return hidden;
}

/** Whether `entry` can be listed: it is not empty, and holds only a to z, 0 to 9 and U+00C0 to U+024F, with no capital. */
export function isUsableEntry(entry: string): boolean {
  if (entry.length === 0) {
    return false;
  }
  for (let i = 0; i < entry.length; i += 1) {
    const code = entry.charCodeAt(i);
    if (
      !isEntryCharacter(code) ||
      (code >= CODE_UPPER_A && code <= CODE_UPPER_Z)
    ) {
      return false;
    }
  }
  return true;
}

/** The rule one reader's texts are drawn with: it gives a text as that reader is shown it. */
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
      if (!isWordAt(text, i)) {
        i += 1;
        continue;
      }
      const start = i;
      while (i < text.length && isWordAt(text, i)) {
        i += 1;
      }
      const word = text.slice(start, i);
      if (listed.has(comparedForm(word))) {
        shown += text.slice(copiedTo, start) + hiddenForm(word);
        copiedTo = i;
      }
    }
    return copiedTo === 0 ? text : shown + text.slice(copiedTo);
  };
}

/** The rule with the filter off: every text is shown as it was sent (rule 2). */
export const SHOW_EVERYTHING: WordHider = (text) => text;
