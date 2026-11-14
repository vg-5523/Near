/**
 * Tests of dropping a reply that is older than a pushed room state.
 */

import { describe, expect, it } from "vitest";
import { createReplyOrder } from "./replyOrder";

describe("createReplyOrder", () => {
  it("takes a reply only when no room state arrived since its request went out", () => {
    const order = createReplyOrder();
    const first = order.requestSent();
    expect(order.isReplyCurrent(first)).toBe(true);
    order.eventArrived();
    expect(order.isReplyCurrent(first)).toBe(false);
    const second = order.requestSent();
    expect(order.isReplyCurrent(second)).toBe(true);
  });
});
