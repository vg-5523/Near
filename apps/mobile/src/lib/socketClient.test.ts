/**
 * Tests of the socket client's states, requests and events, on a stand-in
 * socket and fake timers.
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import { SERVER_BUSY_CODE, roomStateOf } from "@proximity/shared/protocol";
import {
  BUSY_RETRY_FIRST_MS,
  BUSY_RETRY_MAX_MS,
  OFFLINE_AFTER_MS,
  REPLY_WAIT_MS,
  busyRetryDelayMs,
  createSocketClient,
  isConnectionStopped,
  type ClientSocket,
  type SocketClient,
} from "./socketClient";

/** A socket the test drives: it fires events and answers requests as told. */
class StandInSocket implements ClientSocket {
  readonly handlers = new Map<string, ((...args: unknown[]) => void)[]>();
  isSocketActive = true;
  disconnectCalls = 0;
  /** The next acknowledgement, or `null` for none, so the request times out. */
  nextAck: unknown = null;

  on(event: string, listener: (...args: unknown[]) => void): void {
    this.handlers.set(event, [...(this.handlers.get(event) ?? []), listener]);
  }

  off(event: string, listener: (...args: unknown[]) => void): void {
    this.handlers.set(
      event,
      (this.handlers.get(event) ?? []).filter((item) => item !== listener),
    );
  }

  emitWithAck(waitMs: number): Promise<unknown> {
    if (this.nextAck === null) {
      return new Promise((_resolve, reject) => {
        setTimeout(() => {
          reject(new Error("operation has timed out"));
        }, waitMs);
      });
    }
    return Promise.resolve(this.nextAck);
  }

  isActive(): boolean {
    return this.isSocketActive;
  }

  connectCalls = 0;

  connect(): void {
    this.connectCalls += 1;
  }

  disconnect(): void {
    this.disconnectCalls += 1;
    this.isSocketActive = false;
    this.fire("disconnect", "io client disconnect");
  }

  fire(event: string, ...args: unknown[]): void {
    for (const handler of this.handlers.get(event) ?? []) {
      handler(...args);
    }
  }
}

let client: SocketClient | null = null;

function start(): StandInSocket {
  const socket = new StandInSocket();
  client = createSocketClient({
    url: "http://127.0.0.1:1",
    userId: "user-a",
    now: () => 1_000,
    makeSocket: () => socket,
  });
  return socket;
}

function current(): SocketClient {
  if (client === null) {
    throw new Error("No client was started.");
  }
  return client;
}

afterEach(() => {
  client?.close();
  client = null;
  vi.useRealTimers();
});

describe("the connection state", () => {
  it("is offline after a while without a connection, and not before", async () => {
    vi.useFakeTimers();
    start();
    expect(current().snapshot().state).toBe("reconnecting");
    await vi.advanceTimersByTimeAsync(OFFLINE_AFTER_MS - 1);
    expect(current().snapshot().state).toBe("reconnecting");
    await vi.advanceTimersByTimeAsync(1);
    expect(current().snapshot().state).toBe("offline");
  });

  it("returns to connected, and goes offline again after a drop that lasts", async () => {
    vi.useFakeTimers();
    const socket = start();
    socket.fire("connect");
    expect(current().snapshot().state).toBe("connected");
    socket.fire("disconnect", "transport close");
    expect(current().snapshot().state).toBe("reconnecting");
    await vi.advanceTimersByTimeAsync(OFFLINE_AFTER_MS);
    expect(current().snapshot().state).toBe("offline");
    socket.fire("connect");
    expect(current().snapshot().state).toBe("connected");
  });

  it("stops for good after connection:replaced", async () => {
    vi.useFakeTimers();
    const socket = start();
    socket.fire("connect");
    socket.fire("connection:replaced", {});
    expect(current().snapshot().state).toBe("replaced");
    expect(socket.disconnectCalls).toBe(1);
    socket.fire("connect");
    await vi.advanceTimersByTimeAsync(OFFLINE_AFTER_MS * 2);
    expect(current().snapshot().state).toBe("replaced");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("is stopped when the server closes the connection or refuses the handshake", () => {
    const closed = start();
    closed.fire("connect");
    closed.isSocketActive = false;
    closed.fire("disconnect", "io server disconnect");
    expect(current().snapshot().state).toBe("stopped");
    current().close();

    const refused = start();
    refused.isSocketActive = false;
    refused.fire("connect_error", new Error("INVALID_USER_ID"));
    expect(current().snapshot().state).toBe("stopped");
  });

  it("records the last welcome", () => {
    const socket = start();
    socket.fire("connection:welcome", { serverTimeMs: 77 });
    expect(current().snapshot().lastWelcome).toEqual({
      serverTimeMs: 77,
      receivedAtMs: 1_000,
    });
  });
});

describe("subscribers", () => {
  it("are all told of a change, though one throws, from a socket event, the offline timer and a stop", async () => {
    vi.useFakeTimers();
    const socket = start();
    const seen: string[] = [];
    current().subscribe(() => {
      throw new Error("planted subscriber failure");
    });
    current().subscribe(() => {
      seen.push(current().snapshot().state);
    });
    socket.fire("connect");
    socket.fire("disconnect", "transport close");
    await vi.advanceTimersByTimeAsync(OFFLINE_AFTER_MS);
    socket.fire("connection:replaced", {});
    expect(seen).toEqual(["connected", "reconnecting", "offline", "replaced"]);
    expect(socket.disconnectCalls).toBe(1);
  });
});

/** A reply's room state for a user with no room. */
const NO_ROOM = roomStateOf({
  reason: "reply",
  you: "m1",
  room: null,
  reachM: null,
});

describe("request", () => {
  it("gives the server's reply", async () => {
    const socket = start();
    socket.nextAck = { ok: true, data: NO_ROOM };
    expect(
      await current().request("position:report", {
        position: { lat: 1, lng: 2 },
      }),
    ).toEqual({
      isDelivered: true,
      reply: { ok: true, data: NO_ROOM },
    });
  });

  it("is not delivered when no acknowledgement comes in time", async () => {
    vi.useFakeTimers();
    start();
    const outcome = current().request("position:report", {
      position: { lat: 1, lng: 2 },
    });
    await vi.advanceTimersByTimeAsync(REPLY_WAIT_MS);
    expect(await outcome).toEqual({ isDelivered: false });
  });

  it("is not delivered when the reply carries a code this app does not know", async () => {
    const socket = start();
    socket.nextAck = { ok: false, code: "NEWER_THAN_THIS_APP" };
    expect(
      await current().request("position:report", {
        position: { lat: 1, lng: 2 },
      }),
    ).toEqual({ isDelivered: false });
  });
});

describe("on", () => {
  it("catches a listener that throws, and the next event still arrives", () => {
    const socket = start();
    const seen: number[] = [];
    current().on("connection:welcome", (payload) => {
      seen.push(payload.serverTimeMs);
      if (payload.serverTimeMs === 1) {
        throw new Error("planted listener failure");
      }
    });
    socket.fire("connection:welcome", { serverTimeMs: 1 });
    socket.fire("connection:welcome", { serverTimeMs: 2 });
    expect(seen).toEqual([1, 2]);
  });

  it("drops an event whose payload fails its schema", () => {
    const socket = start();
    const seen: unknown[] = [];
    current().on("connection:welcome", (payload) => seen.push(payload));
    socket.fire("connection:welcome", { serverTimeMs: "soon" });
    expect(seen).toEqual([]);
  });
});

describe("close", () => {
  it("leaves no timer running when closed while still reconnecting", async () => {
    vi.useFakeTimers();
    start();
    expect(vi.getTimerCount()).toBe(1);
    current().close();
    expect(vi.getTimerCount()).toBe(0);
    await vi.advanceTimersByTimeAsync(OFFLINE_AFTER_MS);
    expect(current().snapshot().state).toBe("reconnecting");
  });

  it("leaves no timer running", () => {
    vi.useFakeTimers();
    const socket = start();
    socket.fire("connect");
    current().close();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("isConnectionStopped", () => {
  it("is true for replaced and stopped only", () => {
    expect(isConnectionStopped("replaced")).toBe(true);
    expect(isConnectionStopped("stopped")).toBe(true);
    expect(isConnectionStopped("connected")).toBe(false);
    expect(isConnectionStopped("reconnecting")).toBe(false);
    expect(isConnectionStopped("offline")).toBe(false);
  });
});

describe("a server that is busy", () => {
  /** Starts a client whose waits are moved by nothing, so each is the middle of its range. */
  function startSteady(): StandInSocket {
    const socket = new StandInSocket();
    client = createSocketClient({
      url: "http://127.0.0.1:1",
      userId: "user-a",
      now: () => 1_000,
      makeSocket: () => socket,
      drawJitter: () => 0.5,
    });
    return socket;
  }

  /** Fires a refusal for being busy, as socket.io does: the socket stops trying by itself. */
  function refuseBusy(socket: StandInSocket): void {
    socket.isSocketActive = false;
    socket.fire("connect_error", new Error(SERVER_BUSY_CODE));
  }

  it("is busy, not stopped, and asks again after waits that double up to the most", async () => {
    vi.useFakeTimers();
    const socket = startSteady();
    refuseBusy(socket);
    expect(current().snapshot().state).toBe("busy");
    expect(isConnectionStopped("busy")).toBe(false);
    await vi.advanceTimersByTimeAsync(BUSY_RETRY_FIRST_MS - 1);
    expect(socket.connectCalls).toBe(0);
    await vi.advanceTimersByTimeAsync(1);
    expect(socket.connectCalls).toBe(1);
    refuseBusy(socket);
    await vi.advanceTimersByTimeAsync(2 * BUSY_RETRY_FIRST_MS);
    expect(socket.connectCalls).toBe(2);
    for (let i = 0; i < 5; i += 1) {
      refuseBusy(socket);
      await vi.advanceTimersByTimeAsync(BUSY_RETRY_MAX_MS);
    }
    expect(socket.connectCalls).toBe(7);
    expect(current().snapshot().state).toBe("busy");
  });

  it("is connected once let in, and starts its waits again from the first", async () => {
    vi.useFakeTimers();
    const socket = startSteady();
    refuseBusy(socket);
    await vi.advanceTimersByTimeAsync(BUSY_RETRY_FIRST_MS);
    refuseBusy(socket);
    await vi.advanceTimersByTimeAsync(2 * BUSY_RETRY_FIRST_MS);
    socket.isSocketActive = true;
    socket.fire("connect");
    expect(current().snapshot().state).toBe("connected");
    socket.fire("disconnect", "transport close");
    refuseBusy(socket);
    const before = socket.connectCalls;
    await vi.advanceTimersByTimeAsync(BUSY_RETRY_FIRST_MS);
    expect(socket.connectCalls).toBe(before + 1);
  });

  it("asks nothing more once closed, and leaves no timer", async () => {
    vi.useFakeTimers();
    const socket = startSteady();
    refuseBusy(socket);
    current().close();
    await vi.advanceTimersByTimeAsync(BUSY_RETRY_MAX_MS * 2);
    expect(socket.connectCalls).toBe(0);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("falls to reconnecting, then offline, when a later try fails for another reason", async () => {
    vi.useFakeTimers();
    const socket = startSteady();
    refuseBusy(socket);
    await vi.advanceTimersByTimeAsync(BUSY_RETRY_FIRST_MS);
    socket.isSocketActive = true;
    socket.fire("connect_error", new Error("xhr poll error"));
    expect(current().snapshot().state).toBe("reconnecting");
    await vi.advanceTimersByTimeAsync(OFFLINE_AFTER_MS);
    expect(current().snapshot().state).toBe("offline");
  });

  it("still stops for any other refusal", () => {
    const socket = startSteady();
    socket.isSocketActive = false;
    socket.fire("connect_error", new Error("INVALID_USER_ID"));
    expect(current().snapshot().state).toBe("stopped");
  });
});

describe("busyRetryDelayMs", () => {
  it("doubles from the first wait to the most, moved by up to half either way", () => {
    expect(busyRetryDelayMs(0, 0.5)).toBe(1_000);
    expect(busyRetryDelayMs(1, 0.5)).toBe(2_000);
    expect(busyRetryDelayMs(2, 0.5)).toBe(4_000);
    expect(busyRetryDelayMs(3, 0.5)).toBe(5_000);
    expect(busyRetryDelayMs(50, 0.5)).toBe(5_000);
    expect(busyRetryDelayMs(0, 0)).toBe(500);
    expect(busyRetryDelayMs(0, 1)).toBe(1_500);
    expect(busyRetryDelayMs(3, 0)).toBe(2_500);
    expect(busyRetryDelayMs(3, 1)).toBe(5_000);
  });
});
