/**
 * What counts as one emoji (`docs/specs/015-reactions.md`, rule 2): a whole
 * sequence that Unicode recommends for general interchange, by the version the
 * server's own Node holds. Words, digits, two emoji in a row and marks that
 * draw nothing are none.
 */

/** Built from a string, since the pattern's `v` flag is newer than what the compiler writes for. */
const ONE_EMOJI = new RegExp("^\\p{RGI_Emoji}$", "v");

/** Whether `text` is exactly one emoji. */
export function isOneEmoji(text: string): boolean {
  return ONE_EMOJI.test(text);
}
