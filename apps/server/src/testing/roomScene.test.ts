/**
 * Tests of the case scene itself: it refuses a tick that would put every
 * report on a tick.
 */

import { describe, expect, it } from "vitest";
import { STARTING_ROOM_CONFIG } from "../config.ts";
import { OFF_TICK_MS, startScene } from "./roomScene.ts";

describe("startScene", () => {
  it("refuses a tick that divides the time it sits after a tick", async () => {
    await expect(
      startScene({
        rooms: { ...STARTING_ROOM_CONFIG, recalcIntervalMs: OFF_TICK_MS / 2 },
      }),
    ).rejects.toThrow(/every report would land on a tick/u);
  });

  it("takes a tick that does not divide it", async () => {
    const scene = await startScene({
      rooms: { ...STARTING_ROOM_CONFIG, recalcIntervalMs: 3_000 },
    });
    expect(scene.tickMs).toBe(3_000);
    await scene.stop();
  });
});
