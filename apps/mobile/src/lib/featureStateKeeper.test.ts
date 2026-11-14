/**
 * Tests of the keeper of a feature's states by room id: a state pushed before
 * the screen holds its room, a reply crossing a push, when it asks, `stop`,
 * and its bound.
 */

import { describe, expect, it } from "vitest";
import { KEPT_ROOMS, createFeatureStateKeeper } from "./featureStateKeeper";

interface Wave {
  readonly roomId: string;
  readonly by: string | null;
}

/** A keeper over a fake event and a fake request whose answers the test gives. */
function setUp() {
  let push: ((state: Wave) => void) | null = null;
  let isFollowing = false;
  const asked: string[] = [];
  const answers: ((state: Wave | null) => void)[] = [];
  const keeper = createFeatureStateKeeper<Wave>({
    follow(keep) {
      push = keep;
      isFollowing = true;
      return () => {
        isFollowing = false;
      };
    },
    ask(roomId) {
      asked.push(roomId);
      return new Promise((resolve) => answers.push(resolve));
    },
  });
  return {
    keeper,
    asked,
    isFollowing: () => isFollowing,
    push: (state: Wave) => {
      if (push === null) {
        throw new Error("The keeper did not follow the event.");
      }
      push(state);
    },
    /** Answers the oldest request not yet answered, and lets its continuation run. */
    answer: async (state: Wave | null) => {
      const resolve = answers.shift();
      if (resolve === undefined) {
        throw new Error("No request is waiting for an answer.");
      }
      resolve(state);
      await Promise.resolve();
      await Promise.resolve();
    },
  };
}

describe("createFeatureStateKeeper", () => {
  it("shows a state pushed for a room before the screen holds it, once it does", () => {
    const { keeper, push } = setUp();
    keeper.roomHeld(null);
    push({ roomId: "r2", by: "m1" });
    expect(keeper.stateFor(null)).toBeNull();
    keeper.roomHeld("r2");
    expect(keeper.stateFor("r2")).toEqual({ roomId: "r2", by: "m1" });
  });

  it("keeps the same object until a newer one is kept", () => {
    const { keeper, push } = setUp();
    const first = { roomId: "r1", by: "m1" };
    push(first);
    expect(keeper.stateFor("r1")).toBe(first);
    push({ roomId: "r2", by: null });
    expect(keeper.stateFor("r1")).toBe(first);
  });

  it("ignores a reply whose request went out before a push for its room", async () => {
    const { keeper, push, answer } = setUp();
    keeper.connectionChanged("connected");
    keeper.roomHeld("r1");
    push({ roomId: "r1", by: "m2" });
    await answer({ roomId: "r1", by: null });
    expect(keeper.stateFor("r1")).toEqual({ roomId: "r1", by: "m2" });
  });

  it("keeps a reply that crossed a push for another room", async () => {
    const { keeper, push, answer } = setUp();
    keeper.connectionChanged("connected");
    keeper.roomHeld("r1");
    push({ roomId: "r2", by: "m2" });
    await answer({ roomId: "r1", by: "m1" });
    expect(keeper.stateFor("r1")).toEqual({ roomId: "r1", by: "m1" });
    expect(keeper.stateFor("r2")).toEqual({ roomId: "r2", by: "m2" });
  });

  it("ignores a refused or undelivered reply, and one for another room than asked", async () => {
    const { keeper, answer } = setUp();
    keeper.connectionChanged("connected");
    keeper.roomHeld("r1");
    await answer(null);
    keeper.connectionChanged("reconnecting");
    keeper.connectionChanged("connected");
    await answer({ roomId: "r9", by: "m1" });
    expect(keeper.stateFor("r1")).toBeNull();
    expect(keeper.stateFor("r9")).toBeNull();
  });

  it("asks at the first room noted after each connection, and not at later rooms or the same room again", () => {
    const { keeper, asked } = setUp();
    keeper.connectionChanged("connected");
    keeper.roomHeld("r1");
    keeper.roomHeld("r1");
    keeper.roomHeld("r2");
    keeper.roomHeld(null);
    keeper.roomHeld("r3");
    expect(asked).toEqual(["r1"]);
    keeper.connectionChanged("reconnecting");
    keeper.connectionChanged("connected");
    keeper.roomHeld("r4");
    keeper.roomHeld("r5");
    expect(asked).toEqual(["r1", "r3", "r4"]);
  });

  it("asks nothing before the connection has become connected", () => {
    const { keeper, asked } = setUp();
    keeper.roomHeld("r1");
    keeper.roomHeld("r2");
    keeper.connectionChanged("reconnecting");
    expect(asked).toEqual([]);
  });

  it("asks for the held room each time the connection becomes connected, and not while it stays so", () => {
    const { keeper, asked } = setUp();
    keeper.connectionChanged("connected");
    keeper.roomHeld("r1");
    keeper.connectionChanged("connected");
    keeper.connectionChanged("reconnecting");
    keeper.connectionChanged("connected");
    keeper.connectionChanged("offline");
    keeper.connectionChanged("connected");
    expect(asked).toEqual(["r1", "r1", "r1"]);
  });

  it("keeps nothing after stop, pushed or answered, and stops following", async () => {
    const { keeper, push, answer, isFollowing } = setUp();
    let calls = 0;
    keeper.subscribe(() => {
      calls += 1;
    });
    keeper.connectionChanged("connected");
    keeper.roomHeld("r1");
    push({ roomId: "r2", by: "m1" });
    keeper.stop();
    expect(isFollowing()).toBe(false);
    expect(keeper.stateFor("r2")).toBeNull();
    push({ roomId: "r3", by: "m1" });
    await answer({ roomId: "r1", by: "m1" });
    expect(keeper.stateFor("r1")).toBeNull();
    expect(keeper.stateFor("r3")).toBeNull();
    expect(calls).toBe(1);
  });

  it(`holds the states of the ${String(KEPT_ROOMS)} rooms told most recently`, () => {
    const { keeper, push } = setUp();
    for (let i = 1; i <= KEPT_ROOMS; i += 1) {
      push({ roomId: `r${String(i)}`, by: null });
    }
    push({ roomId: "r1", by: "m1" });
    push({ roomId: "r9", by: null });
    expect(keeper.stateFor("r2")).toBeNull();
    expect(keeper.stateFor("r1")).toEqual({ roomId: "r1", by: "m1" });
    expect(keeper.stateFor("r9")).toEqual({ roomId: "r9", by: null });
  });

  it("forgets the state of a room left, so a return to it shows none until told again", () => {
    const { keeper, push } = setUp();
    keeper.connectionChanged("connected");
    push({ roomId: "r1", by: "m2" });
    keeper.roomHeld("r1");
    keeper.roomHeld(null);
    keeper.roomHeld("r1");
    expect(keeper.stateFor("r1")).toBeNull();
  });

  it("drops a reply whose room is no longer the one held", async () => {
    const { keeper, answer } = setUp();
    keeper.connectionChanged("connected");
    keeper.roomHeld("r1");
    keeper.roomHeld(null);
    await answer({ roomId: "r1", by: "m2" });
    keeper.roomHeld("r1");
    expect(keeper.stateFor("r1")).toBeNull();
  });

  it("asks at the first room noted after a connection, though it was learnt from a push", () => {
    const { keeper, asked } = setUp();
    keeper.connectionChanged("connected");
    keeper.roomHeld(null);
    keeper.roomHeld("r1");
    expect(asked).toEqual(["r1"]);
  });

  it("tells every listener though one throws", () => {
    const { keeper, push } = setUp();
    let told = 0;
    keeper.subscribe(() => {
      throw new Error("listener fails");
    });
    keeper.subscribe(() => {
      told += 1;
    });
    push({ roomId: "r1", by: null });
    expect(told).toBe(1);
  });
});
