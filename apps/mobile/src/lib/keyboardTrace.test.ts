/**
 * DIAG(web-keyboard): tests of the record of keyboard measures: newest first,
 * a repeat of the newest measure not kept, and no more than the limit.
 */

import { describe, expect, it } from "vitest";
import { NO_KEYBOARD_INSET } from "./keyboardInset";
import {
  KEYBOARD_SAMPLE_LIMIT,
  createKeyboardTrace,
  type KeyboardSample,
} from "./keyboardTrace";

function sample(atMs: number, shownHeight = 844): KeyboardSample {
  return {
    atMs,
    shownHeight,
    shownOffsetTop: 0,
    shownPageTop: 0,
    shownScale: 1,
    innerHeight: 844,
    clientHeight: 844,
    scrollY: 0,
    frameTop: 0,
    frameBottom: 844,
    hasTextFocus: false,
    focused: null,
    wouldInset: NO_KEYBOARD_INSET,
  };
}

describe("createKeyboardTrace", () => {
  it("keeps samples newest first and tells subscribers", () => {
    const trace = createKeyboardTrace();
    let told = 0;
    trace.subscribe(() => {
      told += 1;
    });
    trace.add(sample(1, 844));
    trace.add(sample(2, 500));
    expect(trace.samples().map((kept) => kept.atMs)).toEqual([2, 1]);
    expect(told).toBe(2);
  });

  it("does not keep a sample that repeats the newest but for its time", () => {
    const trace = createKeyboardTrace();
    trace.add(sample(1, 500));
    const before = trace.samples();
    trace.add(sample(2, 500));
    expect(trace.samples()).toBe(before);
  });

  it("keeps a sample whose focus alone differs", () => {
    const trace = createKeyboardTrace();
    trace.add(sample(1));
    trace.add({ ...sample(2), hasTextFocus: true });
    expect(trace.samples()).toHaveLength(2);
  });

  it("keeps a sample whose focused element alone moved", () => {
    const trace = createKeyboardTrace();
    trace.add({ ...sample(1), focused: { top: 700, bottom: 744 } });
    trace.add({ ...sample(2), focused: { top: 400, bottom: 444 } });
    trace.add({ ...sample(3), focused: { top: 400, bottom: 444 } });
    expect(trace.samples().map((kept) => kept.atMs)).toEqual([2, 1]);
  });

  it("keeps the sample and tells later subscribers when one throws", () => {
    const trace = createKeyboardTrace();
    let told = 0;
    trace.subscribe(() => {
      throw new Error("card broke");
    });
    trace.subscribe(() => {
      told += 1;
    });
    expect(() => {
      trace.add(sample(1));
    }).not.toThrow();
    expect(told).toBe(1);
    expect(trace.samples()).toHaveLength(1);
  });

  it("keeps no more than the limit, dropping the oldest", () => {
    const trace = createKeyboardTrace();
    for (let i = 0; i < KEYBOARD_SAMPLE_LIMIT + 5; i += 1) {
      trace.add(sample(i, i));
    }
    const kept = trace.samples();
    expect(kept).toHaveLength(KEYBOARD_SAMPLE_LIMIT);
    expect(kept[0]?.atMs).toBe(KEYBOARD_SAMPLE_LIMIT + 4);
    expect(kept.at(-1)?.atMs).toBe(5);
  });
});
