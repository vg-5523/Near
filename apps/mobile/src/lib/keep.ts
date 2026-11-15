/**
 * Keeping a value while what it was made from is the same, so that a part of
 * the room page is the same object until one of its own inputs changes.
 *
 * Inputs and fields are compared with `Object.is`, never deeply: a value
 * that is a new object at every call (an array, a nested object) counts as
 * changed every time.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

/** A value as it was made, and the inputs it was made from. */
export interface Kept<T> {
  readonly inputs: readonly unknown[];
  readonly value: T;
}

/** `previous` when it was made from the same `inputs`, each the same value; otherwise the value `make` makes, with `inputs`. */
export function keep<T>(
  previous: Kept<T> | undefined,
  inputs: readonly unknown[],
  make: () => T,
): Kept<T> {
  if (
    previous !== undefined &&
    previous.inputs.length === inputs.length &&
    previous.inputs.every((input, i) => Object.is(input, inputs[i]))
  ) {
    return previous;
  }
  return { inputs, value: make() };
}

/** Whether two values of one shape hold the same values, field by field, each compared with `Object.is`. */
export function isSameFields<T extends object>(a: T, b: T): boolean {
  const aFields = Object.entries(a);
  const bFields = new Map<string, unknown>(Object.entries(b));
  return (
    aFields.length === bFields.size &&
    aFields.every(
      ([field, value]) =>
        bFields.has(field) && Object.is(value, bFields.get(field)),
    )
  );
}
