/**
 * The error the room calculations throw when a rule they keep by construction
 * turns out not to hold. It is never expected, and it is not part of the
 * package's public surface: nothing outside the calculations catches it.
 */

/** A rule a calculation keeps by construction turned out not to hold. Never expected. */
export class BrokenInvariantError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BrokenInvariantError";
  }
}
