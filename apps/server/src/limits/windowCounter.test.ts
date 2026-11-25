/**
 * The counts per window behind the limits of the form "N in a minute", and
 * the limit on file requests built on them.
 */

import { describe, expect, it } from "vitest";
import { createFileRequestLimit } from "./fileRequestLimit.ts";
import { WindowCounter } from "./windowCounter.ts";

const MINUTE_MS = 60_000;

describe("WindowCounter", () => {
  it("takes up to its limit in a window, refuses the next with the wait, and takes again once the window ends", () => {
    const counter = new WindowCounter({
      limit: 3,
      windowMs: MINUTE_MS,
      maxKeys: 10,
    });
    expect(counter.take("a", 0)).toEqual({ isTaken: true });
    expect(counter.take("a", 10_000)).toEqual({ isTaken: true });
    expect(counter.take("a", 20_000)).toEqual({ isTaken: true });
    expect(counter.take("a", 30_000)).toEqual({
      isTaken: false,
      retryAfterMs: 30_000,
    });
    expect(counter.take("a", MINUTE_MS - 1)).toEqual({
      isTaken: false,
      retryAfterMs: 1,
    });
    expect(counter.take("a", MINUTE_MS)).toEqual({ isTaken: true });
  });

  it("counts each key alone", () => {
    const counter = new WindowCounter({
      limit: 1,
      windowMs: MINUTE_MS,
      maxKeys: 10,
    });
    expect(counter.take("a", 0).isTaken).toBe(true);
    expect(counter.take("a", 1).isTaken).toBe(false);
    expect(counter.take("b", 1).isTaken).toBe(true);
  });

  it("forgets a key once its window has ended", () => {
    const counter = new WindowCounter({
      limit: 5,
      windowMs: MINUTE_MS,
      maxKeys: 10,
    });
    counter.take("a", 0);
    counter.take("b", 30_000);
    expect(counter.keyCount).toBe(2);
    counter.take("c", MINUTE_MS);
    expect(counter.keyCount).toBe(2);
    counter.take("c", 2 * MINUTE_MS);
    expect(counter.keyCount).toBe(1);
  });

  it("keeps no more than its most keys under a flood of distinct ones, pushing out the oldest", () => {
    const counter = new WindowCounter({
      limit: 1,
      windowMs: MINUTE_MS,
      maxKeys: 100,
    });
    for (let i = 0; i < 10_000; i += 1) {
      counter.take(`k${String(i)}`, i);
      expect(counter.keyCount).toBeLessThanOrEqual(100);
    }
    expect(counter.keyCount).toBe(100);
    // The newest key is still counted.
    expect(counter.take("k9999", 10_000).isTaken).toBe(false);
  });
});

describe("createFileRequestLimit", () => {
  it("answers up to its limit from one address in a minute and refuses the rest with whole seconds to wait", () => {
    const limit = createFileRequestLimit(2);
    expect(limit.admit("a", 0)).toEqual({ isAdmitted: true });
    expect(limit.admit("a", 1_000)).toEqual({ isAdmitted: true });
    expect(limit.admit("a", 1_500)).toEqual({
      isAdmitted: false,
      retryAfterS: 59,
    });
    expect(limit.admit("b", 1_500)).toEqual({ isAdmitted: true });
    expect(limit.admit("a", MINUTE_MS)).toEqual({ isAdmitted: true });
  });

  it("never tells a wait of 0 seconds", () => {
    const limit = createFileRequestLimit(1);
    limit.admit("a", 0);
    expect(limit.admit("a", MINUTE_MS - 1)).toEqual({
      isAdmitted: false,
      retryAfterS: 1,
    });
  });

  it("admits everything and keeps nothing with no limit", () => {
    const limit = createFileRequestLimit(null);
    for (let i = 0; i < 10_000; i += 1) {
      expect(limit.admit("a", 0)).toEqual({ isAdmitted: true });
    }
    expect(limit.keyCount).toBe(0);
  });
});
