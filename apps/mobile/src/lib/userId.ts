/**
 * Making a user id at random, from a source of random bytes handed in.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own;
 * `identity.ts` hands in the platform's `getRandomValues`.
 */

import { userIdSchema } from "@proximity/shared/protocol";

/** Fills an array with random bytes, as `getRandomValues` does. */
export type FillRandom = (bytes: Uint8Array) => void;

/** The 64 characters a made user id is written in, all allowed by `userIdSchema`. */
const ALPHABET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-";

/** How many characters a made user id has: 22 characters of 6 bits each, 132 bits. */
export const USER_ID_LENGTH = 22;

/**
 * A new random user id. Each byte gives one character from its low 6 bits, so
 * every character is equally likely.
 */
export function makeUserId(fillRandom: FillRandom): string {
  const bytes = new Uint8Array(USER_ID_LENGTH);
  fillRandom(bytes);
  let id = "";
  for (const byte of bytes) {
    id += ALPHABET[byte & 63] ?? "";
  }
  return id;
}

/**
 * The stored user id when it is valid, otherwise a new one, with a flag saying
 * whether it is new and must be stored.
 */
export function storedOrNewUserId(
  stored: string | null,
  fillRandom: FillRandom,
): { readonly userId: string; readonly isNew: boolean } {
  if (stored !== null && userIdSchema.safeParse(stored).success) {
    return { userId: stored, isNew: false };
  }
  return { userId: makeUserId(fillRandom), isNew: true };
}
