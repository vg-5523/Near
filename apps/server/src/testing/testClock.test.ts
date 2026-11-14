/**
 * Tests of the test clock's one-off tasks: their time, their order among
 * recurring ones, cancelling, and that finished timers leave its list.
 */

import { describe, expect, it } from "vitest";
import { createTestClock } from "./testClock.ts";

describe("the test clock's one-off tasks", () => {
  it("runs a one-off task once, at its time", async () => {
    const clock = createTestClock(0);
    const ran: number[] = [];
    clock.after(100, () => {
      ran.push(clock.now());
      return Promise.resolve();
    });
    await clock.advance(99);
    expect(ran).toEqual([]);
    await clock.advance(1_000);
    expect(ran).toEqual([100]);
  });

  it("runs a task set for 0 ms at the next advance, advance(0) included", async () => {
    const clock = createTestClock(0);
    let runs = 0;
    clock.after(0, () => {
      runs += 1;
      return Promise.resolve();
    });
    expect(runs).toBe(0);
    await clock.advance(0);
    expect(runs).toBe(1);
  });

  it("runs a task set for 0 ms by a task inside the same advance", async () => {
    const clock = createTestClock(0);
    const ran: string[] = [];
    clock.every(100, () => {
      ran.push("tick");
      clock.after(0, () => {
        ran.push(`after at ${String(clock.now())}`);
        return Promise.resolve();
      });
      return Promise.resolve();
    });
    await clock.advance(150);
    expect(ran).toEqual(["tick", "after at 100"]);
  });

  it("runs tasks due at one moment in the order they were set, one-off and recurring alike", async () => {
    const clock = createTestClock(0);
    const ran: string[] = [];
    clock.after(100, () => {
      ran.push("first");
      return Promise.resolve();
    });
    clock.every(100, () => {
      ran.push("recurring");
      return Promise.resolve();
    });
    clock.after(100, () => {
      ran.push("third");
      return Promise.resolve();
    });
    await clock.advance(100);
    expect(ran).toEqual(["first", "recurring", "third"]);
  });

  it("does not run a cancelled one-off task", async () => {
    const clock = createTestClock(0);
    let runs = 0;
    const cancel = clock.after(100, () => {
      runs += 1;
      return Promise.resolve();
    });
    cancel();
    await clock.advance(1_000);
    expect(runs).toBe(0);
  });

  it("drops a one-off timer from its list once it has run or been cancelled", async () => {
    const clock = createTestClock(0);
    const done = () => Promise.resolve();
    clock.after(10, done);
    const cancel = clock.after(1_000, done);
    const stop = clock.every(10, done);
    expect(clock.waiting()).toBe(3);
    await clock.advance(10);
    expect(clock.waiting()).toBe(2);
    cancel();
    stop();
    expect(clock.waiting()).toBe(0);
  });

  it("refuses a delay below 0", () => {
    const clock = createTestClock(0);
    expect(() => clock.after(-1, () => Promise.resolve())).toThrow(RangeError);
  });
});
