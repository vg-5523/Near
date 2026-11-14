/**
 * Random strings in the characters a user id allows, from a source of random
 * bytes handed in.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own;
 * `random.ts` hands in the platform's `getRandomValues`.
 */

/** Fills an array with random bytes, as `getRandomValues` does. */
export type FillRandom = (bytes: Uint8Array) => void;

/** The 64 characters a random string is written in, all allowed by the protocol's `userIdSchema`. */
const ALPHABET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-";

/**
 * A random string of `length` characters. Each byte gives one character from its
 * low 6 bits, so every character is equally likely.
 */
export function randomString(fillRandom: FillRandom, length: number): string {
  const bytes = new Uint8Array(length);
  fillRandom(bytes);
  let out = "";
  for (const byte of bytes) {
    out += ALPHABET[byte & 63] ?? "";
  }
  return out;
}
