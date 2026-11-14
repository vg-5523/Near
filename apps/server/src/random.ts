/**
 * The server's only source of randomness.
 *
 * Everything on the server that draws at random is handed a `Random`, as it is
 * handed its clock, so that a test can choose what is drawn. `main.ts` hands in
 * the real one defined here; the test harness hands in its own.
 */

import { randomInt } from "node:crypto";

/** Draws whole numbers at random. */
export interface Random {
  /** A whole number from 0 to `n - 1`. `n` is a whole number, 1 or more. */
  below(n: number): number;
}

/** The real source, Node's cryptographic `randomInt`. */
export const systemRandom: Random = {
  below: (n) => randomInt(n),
};
