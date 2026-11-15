/**
 * The limits on clients, alone: each refuses at its number and admits below
 * it, admits everything when unset, falls when sockets close and when time
 * passes, and keeps a bounded amount under a flood.
 */

import { describe, expect, it } from "vitest";
import { NO_LIMITS, type LimitConfig } from "../config.ts";
import {
  CONNECTION_HEADROOM,
  ConnectionLimits,
  MAX_TRACKED_ADDRESSES,
  NEW_SOCKET_WINDOW_MS,
  type SocketTicket,
} from "./connectionLimits.ts";

const ACTIVE_WINDOW_MS = 30 * 60_000;

function limitsOf(config: Partial<LimitConfig>): ConnectionLimits {
  return new ConnectionLimits({ ...NO_LIMITS, ...config }, ACTIVE_WINDOW_MS);
}

/** Admits a socket and returns its ticket; fails the test when refused. */
function admit(
  limits: ConnectionLimits,
  key: string,
  userId: string,
  nowMs = 0,
): SocketTicket {
  const admission = limits.admitSocket(key, userId, nowMs);
  if (!admission.isAdmitted) {
    throw new Error(`refused by ${admission.limit}`);
  }
  return admission.ticket;
}

function refusal(
  limits: ConnectionLimits,
  key: string,
  userId: string,
  nowMs = 0,
): string | null {
  const admission = limits.admitSocket(key, userId, nowMs);
  return admission.isAdmitted ? null : admission.limit;
}

describe("with no limit set", () => {
  it("admits every socket, connection and report, and keeps no window and no id", () => {
    const limits = limitsOf({});
    for (let i = 0; i < 5_000; i += 1) {
      expect(limits.refuseConnection("a")).toBeNull();
      limits.connectionOpened("a");
      const ticket = admit(limits, "a", `u${String(i)}`);
      expect(ticket.admitReport(0)).toBe(true);
      expect(ticket.admitReport(0)).toBe(true);
    }
    expect(limits.sizes.windowKeys).toBe(0);
    expect(limits.sizes.presentIds).toBe(0);
  });
});

describe("open sockets", () => {
  it("refuses the socket over the limit from one address, admits other addresses, and admits again when one closes", () => {
    const limits = limitsOf({ maxSocketsPerAddress: 3 });
    const tickets = [
      admit(limits, "a", "u1"),
      admit(limits, "a", "u2"),
      admit(limits, "a", "u3"),
    ];
    expect(refusal(limits, "a", "u4")).toBe("addressSockets");
    expect(refusal(limits, "b", "u5")).toBeNull();
    tickets[0]?.release();
    expect(refusal(limits, "a", "u4")).toBeNull();
  });

  it("refuses the socket over the limit on the whole server, from any address", () => {
    const limits = limitsOf({ maxSockets: 2 });
    const first = admit(limits, "a", "u1");
    admit(limits, "b", "u2");
    expect(refusal(limits, "c", "u3")).toBe("serverSockets");
    first.release();
    expect(refusal(limits, "c", "u3")).toBeNull();
  });

  it("counts a release once, however often it is called", () => {
    const limits = limitsOf({ maxSocketsPerAddress: 2 });
    const first = admit(limits, "a", "u1");
    admit(limits, "a", "u2");
    first.release();
    first.release();
    first.release();
    admit(limits, "a", "u3");
    expect(refusal(limits, "a", "u4")).toBe("addressSockets");
  });

  it("forgets an address once its last socket closes", () => {
    const limits = limitsOf({ maxSocketsPerAddress: 2 });
    admit(limits, "a", "u1").release();
    expect(limits.sizes.socketKeys).toBe(0);
  });
});

describe("connections that have not asked for a socket", () => {
  it("are refused once an address holds the headroom times its socket limit, and admitted when one closes", () => {
    const limits = limitsOf({ maxSocketsPerAddress: 3 });
    const releases = [];
    for (let i = 0; i < 3 * CONNECTION_HEADROOM; i += 1) {
      expect(limits.refuseConnection("a")).toBeNull();
      releases.push(limits.connectionOpened("a"));
    }
    expect(limits.refuseConnection("a")).toBe("addressConnections");
    expect(limits.refuseConnection("b")).toBeNull();
    releases[0]?.();
    releases[0]?.();
    expect(limits.refuseConnection("a")).toBeNull();
  });

  it("are refused once the server holds the headroom times its socket limit", () => {
    const limits = limitsOf({ maxSockets: 2 });
    for (let i = 0; i < 2 * CONNECTION_HEADROOM; i += 1) {
      limits.connectionOpened(`k${String(i)}`);
    }
    expect(limits.refuseConnection("z")).toBe("serverConnections");
  });
});

describe("new sockets in a minute", () => {
  it("refuses the socket over the limit from one address in a minute, counts only admissions, and admits again once the minute ends", () => {
    const limits = limitsOf({ maxNewSocketsPerAddressPerMinute: 3 });
    for (let i = 0; i < 3; i += 1) {
      admit(limits, "a", `u${String(i)}`, i).release();
    }
    expect(refusal(limits, "a", "u9", 10)).toBe("addressNewSockets");
    expect(refusal(limits, "a", "u9", 20)).toBe("addressNewSockets");
    expect(refusal(limits, "b", "u9", 20)).toBeNull();
    expect(refusal(limits, "a", "u9", NEW_SOCKET_WINDOW_MS - 1)).toBe(
      "addressNewSockets",
    );
    expect(refusal(limits, "a", "u9", NEW_SOCKET_WINDOW_MS)).toBeNull();
  });

  it("keeps no more than its most addresses under a flood of distinct ones", () => {
    const limits = limitsOf({ maxNewSocketsPerAddressPerMinute: 120 });
    for (let i = 0; i < MAX_TRACKED_ADDRESSES + 5_000; i += 1) {
      admit(limits, `k${String(i)}`, `u${String(i)}`, 0).release();
    }
    expect(limits.sizes.windowKeys).toBe(MAX_TRACKED_ADDRESSES);
    expect(limits.sizes.socketKeys).toBe(0);
  });
});

describe("ids present", () => {
  it("refuses a new id from an address that has as many present as it may, and lets a present one return", () => {
    const limits = limitsOf({ maxIdsPerAddress: 2 });
    expect(admit(limits, "a", "u1").admitReport(0)).toBe(true);
    expect(admit(limits, "a", "u2").admitReport(0)).toBe(true);
    expect(refusal(limits, "a", "u3")).toBe("addressIds");
    expect(refusal(limits, "a", "u1")).toBeNull();
    expect(refusal(limits, "b", "u3")).toBeNull();
  });

  it("stores every report of an admitted socket whatever the id limits, so the ids present pass a limit by the sockets admitted before it filled", () => {
    const limits = limitsOf({ maxIdsPerAddress: 1, maxIds: 1 });
    const first = admit(limits, "a", "u1");
    const second = admit(limits, "a", "u2");
    expect(first.admitReport(0)).toBe(true);
    expect(second.admitReport(0)).toBe(true);
    expect(second.admitReport(1)).toBe(true);
    expect(limits.sizes.presentIds).toBe(2);
    expect(refusal(limits, "a", "u3", 2)).toBe("serverIds");
  });

  it("refuses a new id on the whole server once it has as many present as it may", () => {
    const limits = limitsOf({ maxIds: 2 });
    admit(limits, "a", "u1").admitReport(0);
    admit(limits, "b", "u2").admitReport(0);
    expect(refusal(limits, "c", "u3")).toBe("serverIds");
    expect(refusal(limits, "c", "u1")).toBeNull();
  });

  it("counts an id present until its newest report is ACTIVE_WINDOW old, and then forgets it", () => {
    const limits = limitsOf({ maxIdsPerAddress: 1 });
    const ticket = admit(limits, "a", "u1");
    ticket.admitReport(0);
    ticket.admitReport(10_000);
    expect(refusal(limits, "a", "u2", 10_000 + ACTIVE_WINDOW_MS - 1)).toBe(
      "addressIds",
    );
    expect(refusal(limits, "a", "u2", 10_000 + ACTIVE_WINDOW_MS)).toBeNull();
    expect(limits.sizes.presentIds).toBe(0);
    expect(limits.sizes.presentKeys).toBe(0);
  });

  it("moves an id to the address it last reported from", () => {
    const limits = limitsOf({ maxIdsPerAddress: 1 });
    admit(limits, "a", "u1").admitReport(0);
    admit(limits, "b", "u1").admitReport(1);
    expect(refusal(limits, "a", "u2", 2)).toBeNull();
    expect(refusal(limits, "b", "u2", 2)).toBe("addressIds");
  });

  it("keeps no more ids than the server may have present under a flood of distinct ids and addresses", () => {
    const limits = limitsOf({ maxIds: 3_000, maxIdsPerAddress: 60 });
    for (let i = 0; i < 50_000; i += 1) {
      const admission = limits.admitSocket(
        `k${String(i % 5_000)}`,
        `u${String(i)}`,
        i,
      );
      if (admission.isAdmitted) {
        admission.ticket.admitReport(i);
        admission.ticket.release();
      }
      expect(limits.sizes.presentIds).toBeLessThanOrEqual(3_000);
    }
  });
});

describe("reports from one socket", () => {
  it("stores one per interval and answers the rest without storing them", () => {
    const limits = limitsOf({ minReportIntervalMs: 3_000 });
    const ticket = admit(limits, "a", "u1");
    expect(ticket.admitReport(0)).toBe(true);
    expect(ticket.admitReport(1)).toBe(false);
    expect(ticket.admitReport(2_999)).toBe(false);
    expect(ticket.admitReport(3_000)).toBe(true);
    expect(ticket.admitReport(5_000)).toBe(false);
    expect(ticket.admitReport(6_000)).toBe(true);
  });

  it("counts each socket alone, so a reconnection reports at once", () => {
    const limits = limitsOf({ minReportIntervalMs: 3_000 });
    const first = admit(limits, "a", "u1");
    first.admitReport(0);
    first.release();
    expect(admit(limits, "a", "u1").admitReport(1)).toBe(true);
  });
});
