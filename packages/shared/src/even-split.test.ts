/**
 * Tests of the keeper of an evenly split room: an even draw over seeds, one
 * answer whatever order the members are given in, and a tie going to the
 * lower user id.
 */

import { describe, expect, it } from "vitest";
import { evenSplitKeeper, evenSplitScore } from "./even-split.ts";

const ROOM_ID = "1767225600000-7";

describe("evenSplitKeeper", () => {
  it("picks each of four members about a quarter of the time over many seeds", () => {
    const ids = ["ada", "ben", "cy", "dee"];
    const counts = new Map<string, number>(ids.map((id) => [id, 0]));
    const seeds = 4_000;
    for (let seed = 0; seed < seeds; seed += 1) {
      const keeper = evenSplitKeeper(seed, ROOM_ID, ids) ?? "";
      counts.set(keeper, (counts.get(keeper) ?? 0) + 1);
    }
    for (const id of ids) {
      // A quarter is 1,000; a fair draw stays within 10 % of it far more often than not.
      expect.soft(counts.get(id)).toBeGreaterThan(900);
      expect.soft(counts.get(id)).toBeLessThan(1_100);
    }
  });

  it("gives other rooms other keepers under one seed", () => {
    const ids = ["ada", "ben", "cy", "dee"];
    const keepers = new Set<string | null>();
    for (let counter = 1; counter <= 40; counter += 1) {
      keepers.add(evenSplitKeeper(5, `1767225600000-${String(counter)}`, ids));
    }
    expect(keepers.size).toBe(4);
  });

  it("gives the same keeper whatever order the members come in", () => {
    for (let seed = 0; seed < 50; seed += 1) {
      const keeper = evenSplitKeeper(seed, ROOM_ID, ["a", "b", "c", "d"]);
      expect
        .soft(evenSplitKeeper(seed, ROOM_ID, ["d", "c", "b", "a"]))
        .toBe(keeper);
      expect
        .soft(evenSplitKeeper(seed, ROOM_ID, ["b", "d", "a", "c"]))
        .toBe(keeper);
    }
  });

  it("gives an equal score to the lower user id", () => {
    // Two ids whose scores collide, found by a search: about 77,000 ids give a
    // pair. The ids are scrambled, since ids that differ only in their last few
    // characters rarely collide under FNV.
    const seen = new Map<number, string>();
    let pair: readonly [string, string] | null = null;
    for (let i = 0; pair === null && i < 400_000; i += 1) {
      const id = `u${(Math.imul(i, 2_654_435_761) >>> 0).toString(36)}`;
      const score = evenSplitScore(0, ROOM_ID, id);
      const earlier = seen.get(score);
      if (earlier === undefined) {
        seen.set(score, id);
      } else {
        pair = [earlier, id];
      }
    }
    expect(pair).not.toBeNull();
    const [first, second] = pair ?? ["", ""];
    const lower = first < second ? first : second;
    expect(evenSplitKeeper(0, ROOM_ID, [first, second])).toBe(lower);
    expect(evenSplitKeeper(0, ROOM_ID, [second, first])).toBe(lower);
  });

  it("has no keeper among no members", () => {
    expect(evenSplitKeeper(0, ROOM_ID, [])).toBeNull();
  });
});
