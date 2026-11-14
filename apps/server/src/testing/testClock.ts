/**
 * A clock and scheduler that a test drives by hand.
 *
 * Time moves only when the test calls `set` or `advance`. `advance` runs every
 * recurring task that falls due on the way, in time order (tasks due at the same
 * moment in the order they were scheduled), waiting for each before the next.
 */

import type { Cancel, Clock, Scheduler } from "../clock.ts";

/** A clock and scheduler under the test's control. */
export interface TestClock extends Clock, Scheduler {
  /**
   * Moves the time to `ms` without running any task. A task that falls due
   * before `ms` runs on the next `advance`.
   */
  set(ms: number): void;
  /** Moves the time forward by `ms`, running every task that falls due, in order. */
  advance(ms: number): Promise<void>;
}

interface Timer {
  readonly order: number;
  readonly intervalMs: number;
  readonly task: () => Promise<void>;
  dueMs: number;
  isCancelled: boolean;
}

/** Makes a test clock that starts at `startMs`. */
export function createTestClock(startMs: number): TestClock {
  let nowMs = startMs;
  let nextOrder = 0;
  const timers: Timer[] = [];

  function nextDue(untilMs: number): Timer | null {
    let earliest: Timer | null = null;
    for (const timer of timers) {
      if (
        !timer.isCancelled &&
        timer.dueMs <= untilMs &&
        (earliest === null ||
          timer.dueMs < earliest.dueMs ||
          (timer.dueMs === earliest.dueMs && timer.order < earliest.order))
      ) {
        earliest = timer;
      }
    }
    return earliest;
  }

  return {
    now: () => nowMs,
    set(ms) {
      nowMs = ms;
    },
    async advance(ms) {
      const untilMs = nowMs + ms;
      for (
        let timer = nextDue(untilMs);
        timer !== null;
        timer = nextDue(untilMs)
      ) {
        nowMs = Math.max(nowMs, timer.dueMs);
        timer.dueMs += timer.intervalMs;
        await timer.task();
      }
      nowMs = untilMs;
    },
    every(intervalMs, task): Cancel {
      if (!(intervalMs > 0)) {
        throw new RangeError(
          `A recurring task needs an interval above 0 ms (got ${String(intervalMs)}).`,
        );
      }
      const timer: Timer = {
        order: nextOrder++,
        intervalMs,
        task,
        dueMs: nowMs + intervalMs,
        isCancelled: false,
      };
      timers.push(timer);
      return () => {
        timer.isCancelled = true;
      };
    },
  };
}
