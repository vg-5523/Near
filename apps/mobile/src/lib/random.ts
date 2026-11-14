/**
 * The app's source of randomness, and the random tokens a feature makes up,
 * such as the token a message carries so its sender can match the server's
 * answer.
 *
 * It uses `getRandomValues`, which works over a plain `http://` page where
 * `crypto.randomUUID` throws.
 */

import { getRandomValues } from "expo-crypto";
import { randomString, type FillRandom } from "./randomString";

/** Fills an array with random bytes from the platform's secure source. */
export const fillRandom: FillRandom = (bytes) => {
  getRandomValues(bytes);
};

/** How many characters a token has; each carries 6 random bits. */
export const TOKEN_LENGTH = 22;

/** A new random token, in the characters a user id allows. */
export function makeToken(): string {
  return randomString(fillRandom, TOKEN_LENGTH);
}
