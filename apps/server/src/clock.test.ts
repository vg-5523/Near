/**
 * Tests of the real scheduler, on fake timers.
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import { systemScheduler } from "./clock.ts";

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
