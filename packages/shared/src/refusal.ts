/**
 * The errors the room calculations throw when they refuse their input.
 *
 * A calculation checks its input before doing any work and throws one of these
 * instead of running, so a bad server setting can never make it loop or return a
 * wrong answer. The message is plain words a person can read on the sandbox page.
 */

/** A calculation parameter is not a finite number, or is outside its valid range in spec 001. */
export class InvalidParameterError extends Error {
  /** The parameter's name as spec 001's "Parameters" table writes it, such as `WIDEN_FACTOR`. */
  readonly parameter: string;

  constructor(parameter: string, message: string) {
    super(message);
    this.name = "InvalidParameterError";
    this.parameter = parameter;
  }
}

/** The same user id appears more than once in the eligible users given to calculation 2. */
export class RepeatedUserError extends Error {
  /** The id that appears more than once. Never written into the message: a user id is a secret (`docs/CONVENTIONS.md`, section 6). */
  readonly userId: string;

  constructor(userId: string) {
    super("A user id appears more than once. Each user may appear only once.");
    this.name = "RepeatedUserError";
    this.userId = userId;
  }
}

/** How a refused value is written in a refusal's message: a number as itself, or "not a number". */
export function describeValue(value: number): string {
  return Number.isNaN(value) ? "not a number" : String(value);
}
