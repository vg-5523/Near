/**
 * Tests of the server skeleton through the test harness: the reply wrapper, the
 * handshake, one connection per user, pushed events, hooks, schedules, what
 * leaves the server, what reaches the log, and the harness's own tools.
 *
 * They use requests declared here, never a feature's, so a feature can change
 * its protocol without touching them.
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import {
  defineRequest,
  positionSchema,
  type UserId,
} from "@proximity/shared/protocol";
import {
  handle,
  type FeatureContext,
  type FeatureFactory,
  type FeatureStart,
} from "../feature.ts";
import { HOOK_WARN_AFTER_MS, MAX_MESSAGE_BYTES } from "../transport.ts";
import { HandshakeRefusedError, ServerUnreachableError } from "./testClient.ts";
import {
  TEST_START_MS,
  startTestServer,
  type TestServer,
} from "./testServer.ts";

let servers: TestServer[] = [];

async function start(
  features: readonly FeatureFactory[] = [],
): Promise<TestServer> {
  const server = await startTestServer({ features });
  servers.push(server);
  return server;
}

afterEach(async () => {
  for (const server of servers) {
    await server.close();
  }
  servers = [];
});

/** A request with a position in its payload, answered with the clock's time. */
const probeReport = defineRequest({
  name: "test:report",
  payload: z.object({ position: positionSchema }),
  data: z.object({ receivedAtMs: z.number() }),
  codes: [],
});

/** A request answered with whatever its handler returns, for tests of the wrapper. */
const probeAny = defineRequest({
  name: "test:any",
  payload: z.object({}),
  data: z.object({ count: z.number() }),
  codes: ["FULL"],
});

const reporter: FeatureFactory = () => ({
  name: "reporter",
  requests: [
    handle(probeReport, (context) => ({
      ok: true,
      data: { receivedAtMs: context.clock.now() },
    })),
  ],
});

/** A feature that hands its context to the test and records its hooks. */
function probeFeature(name = "probe"): {
  factory: FeatureFactory;
  context: () => FeatureContext;
  connected: UserId[];
  disconnected: UserId[];
} {
  let captured: FeatureContext | null = null;
  const connected: UserId[] = [];
  const disconnected: UserId[] = [];
  return {
    factory: (startContext) => {
      captured = startContext;
      return {
        name,
        requests: [],
        onUserConnected(_context, userId) {
          connected.push(userId);
        },
        onUserDisconnected(_context, userId) {
          disconnected.push(userId);
        },
      };
    },
    context() {
      if (captured === null) {
        throw new Error("The probe feature was never started.");
      }
      return captured;
    },
    connected,
    disconnected,
  };
}

/** A feature answering `test:any` with `reply`, counting its calls. */
function anyFeature(reply: () => unknown): {
  factory: FeatureFactory;
  calls: () => number;
} {
  let calls = 0;
  return {
    factory: () => ({
      name: "any",
      requests: [
        handle(probeAny, () => {
          calls += 1;
          // A test hands back replies its type would refuse, to test the wrapper's check.
          return reply() as { ok: true; data: { count: number } };
        }),
      ],
    }),
    calls: () => calls,
  };
}

describe("the wrapper around every handler", () => {
  it("answers each of two users with its handler's reply", async () => {
    const harness = await start([reporter]);
    const a = await harness.connect("user-a");
    const b = await harness.connect("user-b");
    const replyA = await a.requestAs(probeReport, {
      position: { lat: 48.8566, lng: 2.3522 },
    });
    await harness.clock.advance(1_234);
    const replyB = await b.requestAs(probeReport, {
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
    const harness = await start([reporter]);
    const a = await harness.connect("user-a");
    expect(await a.requestRaw("test:report", payload)).toEqual({
      ok: false,
      code: "INVALID_PAYLOAD",
    });
  });

  it("answers a handler that throws with INTERNAL, once, and logs the cause", async () => {
    const any = anyFeature(() => {
      throw new Error("planted failure", { cause: new Error("planted cause") });
    });
    const harness = await start([any.factory]);
    const a = await harness.connect("user-a");
    expect(await a.requestRaw("test:any", {})).toEqual({
      ok: false,
      code: "INTERNAL",
    });
    expect(any.calls()).toBe(1);
    const failures = harness.logLines.filter((line) =>
      line.includes('"msg":"request handler failed"'),
    );
    expect(failures).toHaveLength(1);
    expect(failures[0]).toContain("planted cause");
  });

  it("strips a field the reply's schema does not declare", async () => {
    const any = anyFeature(() => ({
      ok: true,
      data: { count: 1, userId: "secret-user" },
    }));
    const harness = await start([any.factory]);
    const a = await harness.connect("user-a");
    expect(await a.requestRaw("test:any", {})).toEqual({
      ok: true,
      data: { count: 1 },
    });
  });

  it("answers INTERNAL for a reply that fails its schema or carries an undeclared code", async () => {
    let next: unknown = { ok: true, data: { count: "one" } };
    const any = anyFeature(() => next);
    const harness = await start([any.factory]);
    const a = await harness.connect("user-a");
    expect(await a.requestRaw("test:any", {})).toEqual({
      ok: false,
      code: "INTERNAL",
    });
    next = { ok: false, code: "NOT_DECLARED" };
    expect(await a.requestRaw("test:any", {})).toEqual({
      ok: false,
      code: "INTERNAL",
    });
    next = { ok: false, code: "FULL" };
    expect(await a.requestRaw("test:any", {})).toEqual({
      ok: false,
      code: "FULL",
    });
  });

  it("answers INTERNAL, and logs it, when a reply cannot be sent", async () => {
    const unsendable = defineRequest({
      name: "test:unsendable",
      payload: z.object({}),
      data: z.object({ big: z.bigint() }),
      codes: [],
    });
    const harness = await start([
      () => ({
        name: "unsendable",
        requests: [handle(unsendable, () => ({ ok: true, data: { big: 1n } }))],
      }),
    ]);
    const a = await harness.connect("user-a");
    expect(await a.requestRaw("test:unsendable", {})).toEqual({
      ok: false,
      code: "INTERNAL",
    });
    expect(
      harness.logLines.filter((line) =>
        line.includes('"msg":"reply could not be sent"'),
      ),
    ).toHaveLength(1);
  });

  it("answers a request of a name nobody handles with UNKNOWN_REQUEST", async () => {
    const harness = await start();
    const a = await harness.connect("user-a");
    expect(await a.requestRaw("no:such-request", {})).toEqual({
      ok: false,
      code: "UNKNOWN_REQUEST",
    });
  });

  it("handles a request sent without an acknowledgement and stays up", async () => {
    const any = anyFeature(() => ({ ok: true, data: { count: 1 } }));
    const harness = await start([any.factory]);
    const a = await harness.connect("user-a");
    a.sendWithoutReply("test:any", {});
    await a.settled();
    expect(any.calls()).toBe(1);
  });

  it("closes a connection that sends a message over the size limit", async () => {
    const harness = await start([reporter]);
    const a = await harness.connect("user-a");
    a.sendWithoutReply("test:report", {
      padding: "x".repeat(MAX_MESSAGE_BYTES),
    });
    expect(await a.closed()).toBe("transport close");
  });
});

describe("features", () => {
  it("are built afresh for every server, so no state passes between them", async () => {
    const counting: FeatureFactory = () => {
      let count = 0;
      return {
        name: "counting",
        requests: [
          handle(probeAny, () => ({ ok: true, data: { count: ++count } })),
        ],
      };
    };
    const first = await start([counting]);
    const second = await start([counting]);
    const a = await first.connect("user-a");
    const b = await second.connect("user-b");
    await a.requestAs(probeAny, {});
    expect(await a.requestAs(probeAny, {})).toEqual({
      ok: true,
      data: { count: 2 },
    });
    expect(await b.requestAs(probeAny, {})).toEqual({
      ok: true,
      data: { count: 1 },
    });
  });
});

describe("the server's settings", () => {
  it("take the values a test passes over the defaults", async () => {
    const harness = await startTestServer({ config: { slot: 5 } });
    servers.push(harness);
    const whoami: unknown = await (await fetch(`${harness.url}/whoami`)).json();
    expect(whoami).toMatchObject({ slot: 5 });
  });
});

describe("the HTTP side", () => {
  it("answers a path that is not a URL path with 404 and keeps serving /whoami", async () => {
    const harness = await start();
    expect((await fetch(`${harness.url}//`)).status).toBe(404);
    expect((await fetch(`${harness.url}//x`)).status).toBe(404);
    const whoami = await fetch(`${harness.url}/whoami?x=1`);
    expect(whoami.status).toBe(200);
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
    const harness = await start([probe.factory]);
    const a = await harness.connect("user-a");
    const b = await harness.connect("user-b");
    expect(
      probe.context().sendToUser("user-b", "connection:welcome", {
        serverTimeMs: 42,
      }),
    ).toBe(true);
    expect(
      probe.context().sendToUser("user-nobody", "connection:welcome", {
        serverTimeMs: 43,
      }),
    ).toBe(false);
    expect(probe.context().isConnected("user-b")).toBe(true);
    expect(probe.context().isConnected("user-nobody")).toBe(false);
    await a.settled();
    await b.settled();
    expect(a.countReceived("connection:welcome")).toBe(1);
    expect(b.countReceived("connection:welcome")).toBe(2);
  });

  it("drops a field the event's schema does not declare", async () => {
    const probe = probeFeature();
    const harness = await start([probe.factory]);
    const a = await harness.connect("user-a");
    const member = { serverTimeMs: 5, userId: "secret-user" };
    probe.context().sendToUser("user-a", "connection:welcome", { ...member });
    await a.settled();
    const events = a
      .transcript()
      .filter((entry) => entry.kind === "event")
      .map((entry) => entry.payload);
    expect(events).toEqual([
      { serverTimeMs: TEST_START_MS },
      { serverTimeMs: 5 },
    ]);
  });

  it("refuses a payload that fails the event's schema, and sends nothing", async () => {
    const probe = probeFeature();
    const harness = await start([probe.factory]);
    const a = await harness.connect("user-a");
    const bad = { serverTimeMs: "soon" } as unknown as { serverTimeMs: number };
    expect(() =>
      probe.context().sendToUser("user-a", "connection:welcome", bad),
    ).toThrow(/fails its schema/u);
    await a.settled();
    expect(a.countReceived("connection:welcome")).toBe(1);
  });

  it("delivers several events to one user in the order they were sent", async () => {
    const probe = probeFeature();
    const harness = await start([probe.factory]);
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
    const harness = await start([probe.factory]);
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
    await second.settled();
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
    const harness = await start([probe.factory]);
    const a = await harness.connect("user-a");
    await a.settled();
    expect(probe.connected).toEqual(["user-a"]);
    expect(probe.disconnected).toEqual([]);
    await a.disconnect();
    expect(probe.disconnected).toEqual(["user-a"]);
    expect(probe.connected).toEqual(["user-a"]);
    expect(probe.context().isConnected("user-a")).toBe(false);
  });

  it("run after the connection's welcome", async () => {
    const harness = await start([
      () => ({
        name: "greeter",
        requests: [],
        onUserConnected(context, userId) {
          context.sendToUser(userId, "connection:welcome", {
            serverTimeMs: 999,
          });
        },
      }),
    ]);
    const a = await harness.connect("user-a");
    expect(await a.next("connection:welcome")).toEqual({
      serverTimeMs: TEST_START_MS,
    });
    expect(await a.next("connection:welcome")).toEqual({ serverTimeMs: 999 });
  });

  it("run one after another for one user, in the order of the features", async () => {
    const order: string[] = [];
    let release: () => void = () => undefined;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    let slowStart: FeatureContext | null = null;
    const slow: FeatureFactory = (startContext) => {
      slowStart = startContext;
      return {
        name: "slow",
        requests: [],
        async onUserConnected() {
          await gate;
          order.push("slow:connected");
        },
        onUserDisconnected() {
          order.push("slow:disconnected");
        },
      };
    };
    const quick: FeatureFactory = () => ({
      name: "quick",
      requests: [],
      onUserConnected() {
        order.push("quick:connected");
      },
      onUserDisconnected() {
        order.push("quick:disconnected");
      },
    });
    const harness = await start([slow, quick]);
    const a = await harness.connect("user-a");
    const disconnected = a.disconnect();
    // The server has seen the disconnect while the slow connect hook still waits.
    await vi.waitFor(() => {
      expect(slowStart?.isConnected("user-a")).toBe(false);
    });
    release();
    await disconnected;
    expect(order).toEqual([
      "slow:connected",
      "quick:connected",
      "slow:disconnected",
      "quick:disconnected",
    ]);
  });

  it("do not fire when the server closes", async () => {
    const probe = probeFeature();
    const harness = await start([probe.factory]);
    const a = await harness.connect("user-a");
    await a.settled();
    await harness.close();
    servers = servers.filter((server) => server !== harness);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(probe.disconnected).toEqual([]);
  });

  it("log a hook that throws and keep the server up", async () => {
    const harness = await start([
      () => ({
        name: "faulty",
        requests: [],
        onUserConnected() {
          throw new Error("planted hook failure");
        },
      }),
    ]);
    const a = await harness.connect("user-a");
    await a.settled();
    expect(
      harness.logLines.filter((line) =>
        line.includes('"msg":"connection hook failed"'),
      ),
    ).toHaveLength(1);
  });
});

describe("closing", () => {
  it("schedules nothing once it has begun", async () => {
    let runs = 0;
    const probe = probeFeature();
    let startContext: FeatureStart | null = null;
    const harness = await start([
      probe.factory,
      (context) => {
        startContext = context;
        return { name: "late", requests: [] };
      },
    ]);
    const closing = harness.close();
    servers = servers.filter((server) => server !== harness);
    const cancel = (startContext as FeatureStart | null)?.scheduler.every(
      1_000,
      () => {
        runs += 1;
        return Promise.resolve();
      },
    );
    await closing;
    await harness.clock.advance(5_000);
    cancel?.();
    expect(runs).toBe(0);
  });

  it("starts no hook that was queued before it began", async () => {
    const order: string[] = [];
    let release: () => void = () => undefined;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const harness = await start([
      () => ({
        name: "slow",
        requests: [],
        async onUserConnected() {
          order.push("slow:started");
          await gate;
        },
      }),
      () => ({
        name: "later",
        requests: [],
        onUserConnected() {
          order.push("later:connected");
        },
      }),
    ]);
    const a = await harness.connect("user-a");
    await a.settled();
    const closing = harness.close();
    servers = servers.filter((server) => server !== harness);
    release();
    await closing;
    expect(order).toEqual(["slow:started"]);
  });
});

describe("a hook that runs long", () => {
  it("is logged as a warning, naming its feature, once it passes the limit", async () => {
    let release: () => void = () => undefined;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const harness = await start([
      () => ({
        name: "stuck",
        requests: [],
        async onUserConnected() {
          await gate;
        },
      }),
    ]);
    const a = await harness.connect("user-a");
    await a.settled();
    const warnings = (): string[] =>
      harness.logLines.filter((line) =>
        line.includes('"msg":"connection hook still running"'),
      );
    await harness.clock.advance(HOOK_WARN_AFTER_MS - 1);
    expect(warnings()).toEqual([]);
    await harness.clock.advance(1);
    expect(warnings()).toHaveLength(1);
    expect(warnings()[0]).toContain('"feature":"stuck"');
    release();
  });
});

describe("scheduled tasks", () => {
  function ticker(intervalMs: number, run: () => void): FeatureFactory {
    return (startContext) => {
      startContext.scheduler.every(intervalMs, () => {
        run();
        return Promise.resolve();
      });
      return { name: "ticker", requests: [] };
    };
  }

  it("run when the clock passes their interval, not before, once per interval", async () => {
    let runs = 0;
    const harness = await start([ticker(5_000, () => (runs += 1))]);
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
      ticker(1_000, () => {
        runs += 1;
        throw new Error("planted task failure");
      }),
    ]);
    await harness.clock.advance(3_000);
    expect(runs).toBe(3);
    expect(
      harness.logLines.filter((line) =>
        line.includes('"msg":"scheduled task failed"'),
      ),
    ).toHaveLength(3);
    expect(
      harness.logLines.find((line) =>
        line.includes('"msg":"scheduled task failed"'),
      ),
    ).toContain('"feature":"ticker"');
  });

  it("stop when the server closes", async () => {
    let runs = 0;
    const harness = await start([ticker(1_000, () => (runs += 1))]);
    await harness.close();
    servers = servers.filter((server) => server !== harness);
    await harness.clock.advance(5_000);
    expect(runs).toBe(0);
  });
});

describe("the test client", () => {
  it("records a reply before an event the server sent after it", async () => {
    const harness = await start([
      () => ({
        name: "answer-then-send",
        requests: [
          handle(probeAny, (context) => {
            setImmediate(() => {
              context.sendToUser(context.userId, "connection:welcome", {
                serverTimeMs: 9,
              });
            });
            return { ok: true, data: { count: 1 } };
          }),
        ],
      }),
    ]);
    const a = await harness.connect("user-a");
    await a.next("connection:welcome");
    for (let round = 0; round < 20; round += 1) {
      await a.requestAs(probeAny, {});
      await a.next("connection:welcome");
    }
    const names = a
      .transcript()
      .slice(1)
      .map((entry) => `${entry.kind} ${entry.name}`);
    expect(names).toEqual(
      Array.from({ length: 20 }, () => [
        "reply test:any",
        "event connection:welcome",
      ]).flat(),
    );
  });

  it("settles and disconnects at once on a connection the server dropped for a newer one", async () => {
    const harness = await start();
    const first = await harness.connect("user-a");
    await harness.connect("user-a");
    await first.closed();
    const startedAt = Date.now();
    await first.settled();
    await first.disconnect();
    expect(Date.now() - startedAt).toBeLessThan(1_000);
  });

  it("disconnects at once when told it was replaced but not yet closed", async () => {
    const harness = await start();
    const first = await harness.connect("user-a");
    await harness.connect("user-a");
    await first.next("connection:replaced");
    const startedAt = Date.now();
    await first.disconnect();
    expect(Date.now() - startedAt).toBeLessThan(1_000);
  });

  it("tells a server that cannot be reached from a refused handshake", async () => {
    const harness = await start();
    const url = harness.url;
    await harness.close();
    servers = servers.filter((server) => server !== harness);
    const { connectTestClient } = await import("./testClient.ts");
    await expect(
      connectTestClient(url, "user-a", () => Promise.resolve()),
    ).rejects.toBeInstanceOf(ServerUnreachableError);
  });

  it("says closed() was the server's doing only when it was", async () => {
    const harness = await start();
    const a = await harness.connect("user-a");
    await a.disconnect();
    expect(await a.closed()).toBe("io client disconnect");
  });

  it("settles once everything sent before has arrived", async () => {
    const probe = probeFeature();
    const harness = await start([probe.factory]);
    const a = await harness.connect("user-a");
    for (const serverTimeMs of [1, 2, 3]) {
      probe.context().sendToUser("user-a", "connection:welcome", {
        serverTimeMs,
      });
    }
    await a.settled();
    expect(a.countReceived("connection:welcome")).toBe(4);
  });

  it("keeps a transcript of events and replies in the order they arrived", async () => {
    const probe = probeFeature();
    const harness = await start([probe.factory, reporter]);
    const a = await harness.connect("user-a");
    await a.requestAs(probeReport, { position: { lat: 1, lng: 2 } });
    probe.context().sendToUser("user-a", "connection:welcome", {
      serverTimeMs: 3,
    });
    await a.settled();
    expect(
      a.transcript().map((entry) => `${entry.kind} ${entry.name}`),
    ).toEqual([
      "event connection:welcome",
      "reply test:report",
      "event connection:welcome",
      "reply harness:settle",
    ]);
  });

  it("gives the oldest untaken event, and discards what is queued", async () => {
    const probe = probeFeature();
    const harness = await start([probe.factory]);
    const a = await harness.connect("user-a");
    probe.context().sendToUser("user-a", "connection:welcome", {
      serverTimeMs: 1,
    });
    await a.settled();
    expect(await a.next("connection:welcome")).toEqual({
      serverTimeMs: TEST_START_MS,
    });
    a.discard("connection:welcome");
    probe.context().sendToUser("user-a", "connection:welcome", {
      serverTimeMs: 2,
    });
    expect(await a.next("connection:welcome")).toEqual({ serverTimeMs: 2 });
  });
});

describe("the log", () => {
  it("never carries any part of a user id, not even its first characters", async () => {
    const harness = await start();
    const client = await harness.connect("zqxv-long-made-up-user");
    await client.settled();
    expect(harness.logLines.join("\n")).not.toContain("zqxv");
  });

  it("never contains a short user id whole, even as the logged prefix", async () => {
    const harness = await start();
    const client = await harness.connect("qzx");
    await client.settled();
    expect(harness.logLines.join("\n")).not.toContain("qzx");
  });

  it("never contains a user id or a coordinate", async () => {
    const userIds = ["secret-alpha-7f3a", "secret-bravo-91c2"];
    const coordinates = [12.3456789, 98.7654321, -45.6781234, 123.4567891];
    const probe = probeFeature();
    const harness = await start([probe.factory, reporter]);

    const a = await harness.connect(userIds[0] ?? "");
    const b = await harness.connect(userIds[1] ?? "");
    await a.requestAs(probeReport, {
      position: { lat: coordinates[0] ?? 0, lng: coordinates[1] ?? 0 },
    });
    await b.requestAs(probeReport, {
      position: { lat: coordinates[2] ?? 0, lng: coordinates[3] ?? 0 },
    });
    await a.requestRaw("test:report", {
      position: { lat: coordinates[0], lng: 999 },
    });
    probe.context().log.info("planted fields", {
      userId: userIds[0],
      UserID: userIds[1],
      nested: { position: { lat: coordinates[0], lng: coordinates[1] } },
      list: [{ lat: coordinates[2] }],
    });
    const again = await harness.connect(userIds[0] ?? "");
    await a.closed();
    await again.disconnect();
    await b.disconnect();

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
