/**
 * Tests of the send limit's delivery times: what counts, the window's
 * boundary, and what the store forgets.
 */

import { describe, expect, it } from "vitest";
import { SendLimitStore } from "./sendLimitStore.ts";

const SETTINGS = { sendLimit: 3, sendWindowMs: 7_000 };

describe("SendLimitStore", () => {
  it("is too fast once the limit is delivered within the window, and not at the window's end", () => {
    const store = new SendLimitStore(SETTINGS);
    store.recordDelivery("usr_a", 1_000);
    store.recordDelivery("usr_a", 2_000);
    expect(store.isTooFast("usr_a", 2_500)).toBe(false);
    store.recordDelivery("usr_a", 3_000);
    expect(store.isTooFast("usr_a", 3_000)).toBe(true);
    expect(store.isTooFast("usr_a", 7_999)).toBe(true);
    expect(store.isTooFast("usr_a", 8_000)).toBe(false);
  });

  it("refuses after one delivery under a limit of 1, until that delivery is a window old", () => {
    const store = new SendLimitStore({ sendLimit: 1, sendWindowMs: 7_000 });
    expect(store.isTooFast("usr_a", 1_000)).toBe(false);
    store.recordDelivery("usr_a", 1_000);
    expect(store.isTooFast("usr_a", 1_000)).toBe(true);
    expect(store.isTooFast("usr_a", 7_999)).toBe(true);
    expect(store.isTooFast("usr_a", 8_000)).toBe(false);
    store.recordDelivery("usr_a", 8_000);
    expect(store.isTooFast("usr_a", 14_999)).toBe(true);
    expect(store.isTooFast("usr_a", 15_000)).toBe(false);
  });

  it("counts each user's own deliveries only", () => {
    const store = new SendLimitStore(SETTINGS);
    for (const atMs of [1_000, 2_000, 3_000]) {
      store.recordDelivery("usr_a", atMs);
    }
    store.recordDelivery("usr_b", 3_000);
    expect(store.isTooFast("usr_a", 4_000)).toBe(true);
    expect(store.isTooFast("usr_b", 4_000)).toBe(false);
    expect(store.isTooFast("usr_c", 4_000)).toBe(false);
  });

  it("keeps at most the limit's number of times for one user, the newest", () => {
    const store = new SendLimitStore(SETTINGS);
    for (const atMs of [1_000, 2_000, 3_000, 4_000, 5_000]) {
      store.recordDelivery("usr_a", atMs);
    }
    // The newest three are 3, 4 and 5 s: the window holds until 10 s.
    expect(store.isTooFast("usr_a", 9_999)).toBe(true);
    expect(store.isTooFast("usr_a", 10_000)).toBe(false);
  });

  it("leaves nothing behind for a user who stops sending, once their window has passed", () => {
    const store = new SendLimitStore(SETTINGS);
    store.recordDelivery("usr_a", 1_000);
    store.recordDelivery("usr_b", 2_000);
    store.recordDelivery("usr_a", 3_000);
    expect(store.forgetExpired(8_999)).toBe(0);
    expect(store.userCount).toBe(2);
    expect(store.forgetExpired(9_000)).toBe(1);
    // usr_b's newest, at 2 s, has passed; usr_a's, at 3 s, has not.
    expect(store.userCount).toBe(1);
    store.forgetExpired(9_999);
    expect(store.userCount).toBe(1);
    store.forgetExpired(10_000);
    expect(store.userCount).toBe(0);
  });

  it("forgets the passed users when asked whether one is too fast", () => {
    const store = new SendLimitStore(SETTINGS);
    store.recordDelivery("usr_a", 1_000);
    store.recordDelivery("usr_b", 5_000);
    expect(store.isTooFast("usr_b", 8_000)).toBe(false);
    expect(store.userCount).toBe(1);
  });
});
