/**
 * Tests of the server's time now, from the last welcome.
 */

import { describe, expect, it } from "vitest";
import { serverNowMs } from "./serverClock";

describe("serverNowMs", () => {
  it("counts from the welcome's server time, not the phone's clock", () => {
    const welcome = { serverTimeMs: 5_000, receivedAtMs: 100_000 };
    expect(serverNowMs(welcome, 103_000)).toBe(8_000);
    expect(serverNowMs(null, 103_000)).toBe(103_000);
  });

  it("counts back as well as on, for a phone clock behind the welcome's arrival", () => {
    const welcome = { serverTimeMs: 50_000, receivedAtMs: 10_000 };
    expect(serverNowMs(welcome, 9_000)).toBe(49_000);
  });
});
