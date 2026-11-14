/**
 * Tests of the real scheduler, on fake timers.
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import { MAX_DELAY_MS, systemScheduler } from "./clock.ts";

afterEach(() => {
  vi.useRealTimers();
});

describe("systemScheduler", () => {
  it("skips a tick while the previous run is pending, so runs never overlap", async () => {
    vi.useFakeTimers();
    let running = 0;
    let mostAtOnce = 0;
    let runs = 0;
    const cancel = systemScheduler.every(100, async () => {
      running += 1;
      runs += 1;
      mostAtOnce = Math.max(mostAtOnce, running);
      await new Promise((resolve) => setTimeout(resolve, 250));
      running -= 1;
    });
    await vi.advanceTimersByTimeAsync(1_000);
    cancel();
    expect(mostAtOnce).toBe(1);
    expect(runs).toBeGreaterThan(1);
  });

  it("runs a one-off task once, at its time", async () => {
    vi.useFakeTimers();
    let runs = 0;
    systemScheduler.after(100, () => {
      runs += 1;
      return Promise.resolve();
    });
    await vi.advanceTimersByTimeAsync(99);
    expect(runs).toBe(0);
    await vi.advanceTimersByTimeAsync(1_000);
    expect(runs).toBe(1);
  });

  it("does not run a one-off task cancelled before its time", async () => {
    vi.useFakeTimers();
    let runs = 0;
    const cancel = systemScheduler.after(100, () => {
      runs += 1;
      return Promise.resolve();
    });
    cancel();
    await vi.advanceTimersByTimeAsync(1_000);
    expect(runs).toBe(0);
  });

  it("refuses a delay below 0, above the longest a timer waits, or not a number", () => {
    const task = () => Promise.resolve();
    expect(() => systemScheduler.after(-1, task)).toThrow(RangeError);
    expect(() => systemScheduler.after(MAX_DELAY_MS + 1, task)).toThrow(
      RangeError,
    );
    expect(() => systemScheduler.after(Number.NaN, task)).toThrow(RangeError);
    systemScheduler.after(0, task)();
    systemScheduler.after(MAX_DELAY_MS, task)();
  });

  it("stops when cancelled", async () => {
    vi.useFakeTimers();
    let runs = 0;
    const cancel = systemScheduler.every(100, () => {
      runs += 1;
      return Promise.resolve();
    });
    await vi.advanceTimersByTimeAsync(250);
    cancel();
    await vi.advanceTimersByTimeAsync(1_000);
    expect(runs).toBe(2);
  });
});
