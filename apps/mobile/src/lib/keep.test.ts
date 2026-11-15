/**
 * Tests of keeping a value while what it was made from is the same, and of
 * comparing two values field by field.
 */

import { describe, expect, it } from "vitest";
import { isSameFields, keep } from "./keep";

describe("keep", () => {
  it("makes the value the first time, and keeps it while every input is the same", () => {
    const made: string[] = [];
    const make = () => {
      made.push("made");
      return { made: made.length };
    };
    const shared = { any: "object" };
    const first = keep(undefined, ["a", 1, shared], make);
    const again = keep(first, ["a", 1, shared], make);
    expect(again).toBe(first);
    expect(made.length).toBe(1);
  });

  it("makes it again when one input is another value, or another object equal to it", () => {
    const make = () => ({});
    const first = keep(undefined, ["a", { same: true }], make);
    expect(keep(first, ["b", first.inputs[1]], make)).not.toBe(first);
    expect(keep(first, ["a", { same: true }], make)).not.toBe(first);
    expect(keep(first, ["a"], make)).not.toBe(first);
  });

  it("compares with Object.is, so NaN is the same input", () => {
    const first = keep(undefined, [Number.NaN], () => ({}));
    expect(keep(first, [Number.NaN], () => ({}))).toBe(first);
  });
});

describe("isSameFields", () => {
  it("holds for two objects with the same fields, each the same value", () => {
    const shared = [1, 2];
    expect(isSameFields({ a: 1, b: shared }, { a: 1, b: shared })).toBe(true);
  });

  it("does not hold for another value, a field more, or a nested object equal but not the same", () => {
    expect(isSameFields({ a: 1 }, { a: 2 })).toBe(false);
    expect(
      isSameFields<{ a: number; b?: number }>({ a: 1 }, { a: 1, b: 2 }),
    ).toBe(false);
    expect(isSameFields({ a: [1] }, { a: [1] })).toBe(false);
  });
});
