import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RESUME_WAIT_MS } from "@proximity/shared/protocol";
import {
  TELL_AGAIN_MS,
  keepPaused,
  readPause,
  resumeWaitMs,
  storedPause,
} from "./pause";
import type { ConnectionState, SocketClient } from "./socketClient";

describe("resumeWaitMs", () => {
  it("counts down to nothing, and is nothing under a clock set back", () => {
    expect(resumeWaitMs(1_000, 1_000)).toBe(RESUME_WAIT_MS);
    expect(resumeWaitMs(1_000, 31_000)).toBe(RESUME_WAIT_MS - 30_000);
    expect(resumeWaitMs(1_000, 1_000 + RESUME_WAIT_MS)).toBe(0);
    expect(resumeWaitMs(1_000, 1_000 + 10 * RESUME_WAIT_MS)).toBe(0);
    expect(resumeWaitMs(1_000, 999)).toBe(0);
  });
});

describe("readPause", () => {
  it("reads what was stored, and nothing else as a pause", () => {
    expect(readPause(storedPause(1_794_674_400_000))).toBe(1_794_674_400_000);
    for (const text of [null, "", "soon", "-5", "1.5", "NaN"]) {
      expect(readPause(text)).toBeNull();
    }
  });
});

describe("keepPaused", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  /** A client whose connection the test sets, and which answers as `isAnswered` says. */
  function fakeClient(first: ConnectionState) {
    let state = first;
    let listener: () => void = () => undefined;
    const held = { isAnswered: true, sent: 0 };
    const client = {
      snapshot: () => ({ state, lastWelcome: null }),
      subscribe: (called: () => void) => {
        listener = called;
        return () => {
          listener = () => undefined;
        };
      },
      request: () => {
        held.sent += 1;
        return Promise.resolve(
          held.isAnswered
            ? { isDelivered: true, reply: { ok: true, data: {} } }
            : { isDelivered: false },
        );
      },
    } as unknown as SocketClient;
    return {
      client,
      held,
      become: (next: ConnectionState) => {
        state = next;
        listener();
      },
    };
  }

  it("tells the server at once, and again each time the connection comes back", () => {
    const { client, held, become } = fakeClient("connected");
    const stop = keepPaused(client);
    expect(held.sent).toBe(1);
    become("connected");
    expect(held.sent).toBe(1);
    become("reconnecting");
    become("connected");
    expect(held.sent).toBe(2);
    stop();
    become("reconnecting");
    become("connected");
    expect(held.sent).toBe(2);
  });

  it("waits for a connection before it tells anything", () => {
    const { client, held, become } = fakeClient("reconnecting");
    keepPaused(client);
    expect(held.sent).toBe(0);
    become("connected");
    expect(held.sent).toBe(1);
  });

  it("tells it again while it is not answered, until it is or the pause ends", async () => {
    const { client, held } = fakeClient("connected");
    held.isAnswered = false;
    const stop = keepPaused(client);
    await vi.advanceTimersByTimeAsync(TELL_AGAIN_MS);
    expect(held.sent).toBe(2);
    held.isAnswered = true;
    await vi.advanceTimersByTimeAsync(TELL_AGAIN_MS);
    expect(held.sent).toBe(3);
    await vi.advanceTimersByTimeAsync(10 * TELL_AGAIN_MS);
    expect(held.sent).toBe(3);
    stop();

    const other = fakeClient("connected");
    other.held.isAnswered = false;
    const stopOther = keepPaused(other.client);
    await vi.advanceTimersByTimeAsync(0);
    stopOther();
    await vi.advanceTimersByTimeAsync(10 * TELL_AGAIN_MS);
    expect(other.held.sent).toBe(1);
  });
});
