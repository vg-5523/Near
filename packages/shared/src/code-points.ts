/**
 * Counting a text's length in Unicode code points, as the specs count a
 * nickname's and a message's length.
 *
 * A JavaScript string's `length` counts UTF-16 units, in which an emoji outside
 * the basic plane is two. Every limit the specs state in characters is checked
 * with this function, never with `length`.
 */

/** The number of Unicode code points in `text`. A lone surrogate counts as one. */
export function countCodePoints(text: string): number {
  // eslint-disable-next-line @typescript-eslint/no-misused-spread -- the spec counts code points, which is exactly what spreading a string yields
  return [...text].length;
}
