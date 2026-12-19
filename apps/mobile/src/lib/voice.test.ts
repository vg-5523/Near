import { describe, expect, it } from "vitest";
import {
  VOICE_FETCH_PIECE_BYTES,
  VOICE_SEND_PIECE_CHARS,
  type RequestName,
  type RequestPayload,
} from "@proximity/shared/protocol";
import type { RequestOutcome, SocketClient } from "./socketClient";
import { audioBytes, fetchVoice, sendVoice, firstToExpire } from "./voice";
import { BARS, VOICE_ROOM, voiceMemo } from "./voice.testing";

type Request = readonly [name: string, payload: unknown];

/** A client whose answers are `answerTo`'s, and what it was asked. `null` is no answer. */
function fakeClient(answerTo: (name: string, payload: unknown) => unknown) {
  const asked: Request[] = [];
  const client: Pick<SocketClient, "request"> = {
    request<N extends RequestName>(name: N, payload: RequestPayload<N>) {
      asked.push([name, payload]);
      const reply = answerTo(name, payload);
      return Promise.resolve(
        (reply === null
          ? { isDelivered: false }
          : { isDelivered: true, reply }) as RequestOutcome<N>,
      );
    },
  };
  return { client, asked };
}

const OK = { ok: true, data: { uploadId: "u", memoId: "m" } };
const CLIP = {
  audio: "A".repeat(VOICE_SEND_PIECE_CHARS * 5) + "AAA=",
  durationMs: 9_000,
  bars: BARS,
};

describe("sendVoice", () => {
  it("says the memo's size, sends every piece once in its place, and then delivers it", async () => {
    const { client, asked } = fakeClient(() => OK);
    expect(await sendVoice(client, VOICE_ROOM, CLIP)).toEqual({ kind: "sent" });
    expect(asked[0]).toEqual([
      "voice:start",
      {
        roomId: VOICE_ROOM,
        durationMs: 9_000,
        bars: BARS,
        sizeBytes: 45_002,
      },
    ]);
    const pieces = asked.slice(1, -1).map(([, payload]) => payload) as {
      index: number;
      data: string;
    }[];
    expect(pieces.map((piece) => piece.index)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(pieces.map((piece) => piece.data).join("")).toBe(CLIP.audio);
    expect(asked.at(-1)).toEqual(["voice:send", { uploadId: "u" }]);
  });

  it("is not sent when an answer is missing before the delivery, and unknown when the delivery's is", async () => {
    for (const [silent, kind] of [
      ["voice:start", "notSent"],
      ["voice:piece", "notSent"],
      ["voice:send", "unknown"],
    ] as const) {
      const { client } = fakeClient((name) => (name === silent ? null : OK));
      expect(await sendVoice(client, VOICE_ROOM, CLIP)).toEqual({ kind });
    }
  });

  it("stops at a refusal and hands on its code", async () => {
    const { client, asked } = fakeClient(() => ({
      ok: false,
      code: "TOO_MANY",
    }));
    expect(await sendVoice(client, VOICE_ROOM, CLIP)).toEqual({
      kind: "refused",
      code: "TOO_MANY",
    });
    expect(asked).toHaveLength(1);
  });
});

describe("fetchVoice", () => {
  const memo = voiceMemo({ sizeBytes: VOICE_FETCH_PIECE_BYTES * 2 + 1 });

  it("joins the pieces in order", async () => {
    const { client } = fakeClient((_name, payload) => ({
      ok: true,
      data: { data: String((payload as { index: number }).index) },
    }));
    expect(await fetchVoice(client, memo)).toEqual({
      kind: "audio",
      audio: "012",
    });
  });

  it("tells a memo that is gone from one not answered for", async () => {
    const gone = fakeClient(() => ({ ok: false, code: "GONE" }));
    expect(await fetchVoice(gone.client, memo)).toEqual({ kind: "gone" });
    const failed = fakeClient(() => ({ ok: false, code: "INTERNAL" }));
    expect(await fetchVoice(failed.client, memo)).toEqual({ kind: "failed" });
    const silent = fakeClient(() => null);
    expect(await fetchVoice(silent.client, memo)).toEqual({ kind: "failed" });
  });
});

describe("audioBytes", () => {
  it("counts the bytes base64 holds, its padding left out", () => {
    for (const bytes of [1, 2, 3, 100]) {
      expect(audioBytes(Buffer.alloc(bytes).toString("base64"))).toBe(bytes);
    }
  });
});

describe("firstToExpire", () => {
  it("is the memo with the least time left, wherever it stands, and none of none", () => {
    const [late, soon, later] = [70_000, 61_000, 80_000].map((expiresAtMs) =>
      voiceMemo({ expiresAtMs }),
    );
    if (late === undefined || soon === undefined || later === undefined) {
      throw new Error("Three memos were made.");
    }
    expect(firstToExpire([late, soon, later])).toBe(soon);
    expect(firstToExpire([])).toBe(undefined);
  });
});
