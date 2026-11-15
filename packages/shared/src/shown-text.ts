/**
 * Characters a text shown to other people may not hold, since they are shown
 * it as it is: a control character (line breaks and tabs among them), a line
 * or paragraph separator, or a character that sets the direction of the text
 * around it (embeddings, overrides, isolates and marks). A nickname and a
 * poll's question and answers are refused with any of them.
 */

const NOT_SHOWN_AS_IS =
  // eslint-disable-next-line no-control-regex -- the control characters are refused on purpose, written as ranges because a phone's engine may not take a property escape
  /[\u0000-\u001F\u007F-\u009F\u2028\u2029\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/u;

/** Whether `text` holds any of the characters `NOT_SHOWN_AS_IS` lists. */
export function holdsUnshownCharacter(text: string): boolean {
  return NOT_SHOWN_AS_IS.test(text);
}
