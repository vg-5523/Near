/**
 * Tests of the server skeleton through the test harness: the reply wrapper, the
 * handshake, one connection per user, pushed events, hooks, recurring tasks and
 * what reaches the log.
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { defineRequest, type UserId } from "@proximity/shared/protocol";
import { handle, type Feature, type FeatureContext } from "../feature.ts";
import { HandshakeRefusedError } from "./testClient.ts";
import {
  TEST_START_MS,
  startTestServer,
  type TestServer,
} from "./testServer.ts";

let server: TestServer | null = null;

async function start(features: readonly Feature[] = []): Promise<TestServer> {
  server = await startTestServer({ features });
  return server;
}

afterEach(async () => {
  await server?.close();
  server = null;
});

/** A feature that hands its context to the test and counts its hooks. */
function probeFeature(): {
  feature: Feature;
  context: () => FeatureContext;
  connected: UserId[];
  disconnected: UserId[];
} {
  let captured: FeatureContext | null = null;
  const connected: UserId[] = [];
  const disconnected: UserId[] = [];
  return {
    feature: {
      name: "probe",
      requests: [],
      onUserConnected(context, userId) {
        captured = context;
        connected.push(userId);
      },
      onUserDisconnected(_context, userId) {
        disconnected.push(userId);
      },
    },
    context() {
      if (captured === null) {
        throw new Error(
          "No user has connected yet, so no context was captured.",
        );
      }
      return captured;
    },
    connected,
    disconnected,
  };
}

describe("position:report", () => {
  it("acknowledges two users at two positions with the clock's time", async () => {
    const harness = await start();
    const a = await harness.connect("user-a");
    const b = await harness.connect("user-b");

    const replyA = await a.request("position:report", {
      position: { lat: 48.8566, lng: 2.3522 },
    });
    await harness.clock.advance(1_234);
    const replyB = await b.request("position:report", {
      position: { lat: -33.8688, lng: 151.2093 },
    });

    expect(replyA).toEqual({ ok: true, data: { receivedAtMs: TEST_START_MS } });
    expect(replyB).toEqual({
      ok: true,
      data: { receivedAtMs: TEST_START_MS + 1_234 },
    });
  });

  it.each([
    ["a latitude out of range", { position: { lat: 91, lng: 0 } }],
    ["a longitude out of range", { position: { lat: 0, lng: -181 } }],
    ["NaN", { position: { lat: Number.NaN, lng: 0 } }],
    ["a missing lng", { position: { lat: 0 } }],
    ["a missing position", {}],
    ["no payload at all", undefined],
  ])("answers %s with INVALID_PAYLOAD", async (_label, payload) => {
    const harness = await start();
    const a = await harness.connect("user-a");
    expect(await a.requestRaw("position:report", payload)).toEqual({
      ok: false,
      code: "INVALID_PAYLOAD",
    });
  });
});

describe("the wrapper around every handler", () => {
  const explode = defineRequest({
    name: "test:explode",
    payload: z.object({}),
    data: z.object({}),
    codes: [],
  });

  it("answers a handler that throws with INTERNAL, once, and logs the cause", async () => {
    let calls = 0;
    const harness = await start([
      {
        name: "explosive",
        requests: [
          handle(explode, () => {
            calls += 1;
            throw new Error("planted failure", {
              cause: new Error("planted cause"),
            });
          }),
        ],
      },
    ]);
    const a = await harness.connect("user-a");

    expect(await a.requestRaw("test:explode", {})).toEqual({
      ok: false,
      code: "INTERNAL",
    });
    expect(calls).toBe(1);
    const failures = harness.logLines.filter((line) =>
      line.includes('"msg":"request handler failed"'),
    );
    expect(failures).toHaveLength(1);
    expect(failures[0]).toContain("planted cause");
  });

  it("handles a request sent without an acknowledgement and stays up", async () => {
    let calls = 0;
    const harness = await start([
      {
        name: "counter",
        requests: [
          handle(explode, () => {
            calls += 1;
            return { ok: true, data: {} };
          }),
        ],
      },
    ]);
    const a = await harness.connect("user-a");
    a.sendWithoutReply("test:explode", {});
    // Requests on one connection are handled in the order they arrive.
    expect(
      await a.request("position:report", { position: { lat: 1, lng: 2 } }),
    ).toMatchObject({ ok: true });
    expect(calls).toBe(1);
  });
});

describe("the handshake", () => {
  it.each([
    ["an id with a space", "bad id"],
    ["an empty id", ""],
    ["an id of 65 characters", "x".repeat(65)],
  ])("refuses %s", async (_label, userId) => {
    const harness = await start();
    await expect(harness.connect(userId)).rejects.toThrow(
      new HandshakeRefusedError("INVALID_USER_ID"),
    );
  });

  it("sends connection:welcome to each connection, with the clock's time", async () => {
    const harness = await start();
    const a = await harness.connect("user-a");
    await harness.clock.advance(500);
    const b = await harness.connect("user-b");
    expect(await a.next("connection:welcome")).toEqual({
      serverTimeMs: TEST_START_MS,
    });
    expect(await b.next("connection:welcome")).toEqual({
      serverTimeMs: TEST_START_MS + 500,
    });
  });
});

describe("sendToUser", () => {
  it("reaches that user and no other, and reports a user with no connection", async () => {
    const probe = probeFeature();
    const harness = await start([probe.feature]);
    const a = await harness.connect("user-a");
    const b = await harness.connect("user-b");
    await a.next("connection:welcome");
    await b.next("connection:welcome");

    expect(
      probe.context().sendToUser("user-b", "connection:welcome", {
        serverTimeMs: 42,
      }),
    ).toBe(true);
    expect(await b.next("connection:welcome")).toEqual({ serverTimeMs: 42 });
    expect(
      probe.context().sendToUser("user-nobody", "connection:welcome", {
        serverTimeMs: 43,
      }),
    ).toBe(false);
    expect(probe.context().isConnected("user-b")).toBe(true);
    expect(probe.context().isConnected("user-nobody")).toBe(false);

    // A round trip on each connection, so anything sent to A would have arrived.
    await a.request("position:report", { position: { lat: 0, lng: 0 } });
    await b.request("position:report", { position: { lat: 0, lng: 0 } });
    expect(a.countReceived("connection:welcome")).toBe(1);
    expect(b.countReceived("connection:welcome")).toBe(2);
  });

  it("delivers several events to one user in the order they were sent", async () => {
    const probe = probeFeature();
    const harness = await start([probe.feature]);
    const a = await harness.connect("user-a");
    await a.next("connection:welcome");

    const sent = Array.from({ length: 50 }, (_, i) => i + 1);
    for (const serverTimeMs of sent) {
      probe.context().sendToUser("user-a", "connection:welcome", {
        serverTimeMs,
      });
    }
    const received: number[] = [];
    while (received.length < sent.length) {
      received.push((await a.next("connection:welcome")).serverTimeMs);
    }
    expect(received).toEqual(sent);
  });
});

describe("one connection per user id", () => {
  it("replaces the older connection, delivers once on the newer, and fires no hook", async () => {
    const probe = probeFeature();
    const harness = await start([probe.feature]);
    const first = await harness.connect("user-a");
    await first.next("connection:welcome");
    expect(probe.connected).toEqual(["user-a"]);

    const second = await harness.connect("user-a");
    expect(await first.next("connection:replaced")).toEqual({});
    expect(await first.closed()).toBe("io server disconnect");
    await second.next("connection:welcome");

    expect(
      probe.context().sendToUser("user-a", "connection:welcome", {
        serverTimeMs: 7,
      }),
    ).toBe(true);
    expect(await second.next("connection:welcome")).toEqual({
      serverTimeMs: 7,
    });
    await second.request("position:report", { position: { lat: 0, lng: 0 } });
    expect(first.countReceived("connection:welcome")).toBe(1);
    expect(second.countReceived("connection:welcome")).toBe(2);
    expect(probe.connected).toEqual(["user-a"]);
    expect(probe.disconnected).toEqual([]);
    expect(probe.context().isConnected("user-a")).toBe(true);
  });
});

describe("connection hooks", () => {
  it("fire once each when a user connects and when their connection closes", async () => {
    const probe = probeFeature();
    const harness = await start([probe.feature]);
    const a = await harness.connect("user-a");
    await a.next("connection:welcome");
    expect(probe.connected).toEqual(["user-a"]);
    expect(probe.disconnected).toEqual([]);

    a.disconnect();
    await vi.waitFor(() => {
      expect(probe.disconnected).toEqual(["user-a"]);
    });
    expect(probe.connected).toEqual(["user-a"]);
    expect(probe.context().isConnected("user-a")).toBe(false);
  });

  it("log a hook that throws and keep the server up", async () => {
    const harness = await start([
      {
        name: "faulty",
        requests: [],
        onUserConnected() {
          throw new Error("planted hook failure");
        },
      },
    ]);
    const a = await harness.connect("user-a");
    expect(
      await a.request("position:report", { position: { lat: 0, lng: 0 } }),
    ).toMatchObject({ ok: true });
    expect(
      harness.logLines.filter((line) =>
        line.includes('"msg":"connection hook failed"'),
      ),
    ).toHaveLength(1);
  });
});

describe("recurring tasks", () => {
  it("run when the clock passes their interval, not before, once per interval", async () => {
    let runs = 0;
    const harness = await start([
      {
        name: "ticker",
        requests: [],
        tasks: [
          {
            name: "tick",
            intervalMs: 5_000,
            run: () => {
              runs += 1;
            },
          },
        ],
      },
    ]);
    await harness.clock.advance(4_999);
    expect(runs).toBe(0);
    await harness.clock.advance(1);
    expect(runs).toBe(1);
    await harness.clock.advance(15_000);
    expect(runs).toBe(4);
  });

  it("keep their schedule after a run that throws", async () => {
    let runs = 0;
    const harness = await start([
      {
        name: "faulty",
        requests: [],
        tasks: [
          {
            name: "tick",
            intervalMs: 1_000,
            run: () => {
              runs += 1;
              throw new Error("planted task failure");
            },
          },
        ],
      },
    ]);
    await harness.clock.advance(3_000);
    expect(runs).toBe(3);
    expect(
      harness.logLines.filter((line) =>
        line.includes('"msg":"recurring task failed"'),
      ),
    ).toHaveLength(3);
  });
});

describe("the log", () => {
  it("never contains a short user id whole, even as the logged prefix", async () => {
    const harness = await start();
    const client = await harness.connect("qzx");
    await client.next("connection:welcome");
    expect(harness.logLines.join("\n")).not.toContain("qzx");
  });

  it("never contains a user id or a coordinate", async () => {
    const userIds = ["secret-alpha-7f3a", "secret-bravo-91c2"];
    const coordinates = [12.3456789, 98.7654321, -45.6781234, 123.4567891];
    const probe = probeFeature();
    const harness = await start([probe.feature]);

    const a = await harness.connect(userIds[0] ?? "");
    const b = await harness.connect(userIds[1] ?? "");
    await a.request("position:report", {
      position: { lat: coordinates[0] ?? 0, lng: coordinates[1] ?? 0 },
    });
    await b.request("position:report", {
      position: { lat: coordinates[2] ?? 0, lng: coordinates[3] ?? 0 },
    });
    await a.requestRaw("position:report", {
      position: { lat: coordinates[0], lng: 999 },
    });
    probe.context().log.info("planted fields", {
      userId: userIds[0],
      nested: { position: { lat: coordinates[0], lng: coordinates[1] } },
      list: [{ lat: coordinates[2] }],
    });
    const again = await harness.connect(userIds[0] ?? "");
    await a.closed();
    again.disconnect();
    b.disconnect();
    await vi.waitFor(() => {
      expect(probe.disconnected).toHaveLength(2);
    });

    const log = harness.logLines.join("\n");
    expect(harness.logLines.length).toBeGreaterThan(5);
    expect(log).toContain('"msg":"planted fields"');
    for (const userId of userIds) {
      expect(log).not.toContain(userId);
    }
    for (const coordinate of coordinates) {
      expect(log).not.toContain(String(coordinate));
    }
  });
});
