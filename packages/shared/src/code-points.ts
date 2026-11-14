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
  // A string's iterator yields one code point at a time.
  return [...text].length;
}
