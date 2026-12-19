/**
 * Spec 009's cases about playing (`docs/specs/009-voice-memos.md`), named
 * `spec 009 case <n>`, with the phone's sound and the server stood in for.
 */

import { describe, expect, it } from "vitest";
import type { VoiceFetchResult } from "./voice";
import { createVoicePlayer } from "./voicePlayer";
import { answer, settled, voiceMemo, type Answer } from "./voice.testing";

const ANA = voiceMemo({ memoId: "a".repeat(32) });
const BEN = voiceMemo({ memoId: "b".repeat(32) });
const AUDIO: VoiceFetchResult = { kind: "audio", audio: "AAAA" };

function setUp() {
  const held = { nowMs: 2_000 };
  const did: string[] = [];
  const fetches: Answer<VoiceFetchResult>[] = [];
  const ends = new Map<string, (isWell: boolean) => void>();
  const nameOf = (memoId: string) => (memoId === ANA.memoId ? "Ana" : "Ben");
  const player = createVoicePlayer({
    fetch: (memo) => {
      did.push(`fetch ${nameOf(memo.memoId)}`);
      const next = answer<VoiceFetchResult>();
      fetches.push(next);
      return next.promise;
    },
    open: (memoId) =>
      Promise.resolve({
        play: (onEnd) => {
          did.push(`play ${nameOf(memoId)}`);
          ends.set(memoId, onEnd);
        },
        pause: () => did.push(`pause ${nameOf(memoId)}`),
        stop: () => did.push(`stop ${nameOf(memoId)}`),
        seek: (positionMs) =>
          did.push(`seek ${nameOf(memoId)} ${String(positionMs)}`),
        positionMs: () => 4_000,
        close: () => did.push(`close ${nameOf(memoId)}`),
      }),
    serverNowMs: () => held.nowMs,
    onGone: (memoId) => did.push(`gone ${nameOf(memoId)}`),
    onFailed: () => did.push("failed"),
  });
  return {
    held,
    did,
    player,
    fetched: async (result: VoiceFetchResult) => {
      fetches.at(-1)?.give(result);
      await settled();
    },
    ended: (memoId: string, isWell: boolean) => ends.get(memoId)?.(isWell),
  };
}

describe("spec 009: playing a voice memo", () => {
  it("spec 009 case 5: plays nothing until a press, and a replay needs no second fetch", async () => {
    const set = setUp();
    set.player.hold(new Set([ANA.memoId, BEN.memoId]));
    expect(set.did).toEqual([]);
    set.player.press(ANA);
    expect(set.player.snapshot()).toEqual({
      memoId: ANA.memoId,
      phase: "loading",
    });
    await set.fetched(AUDIO);
    expect(set.player.snapshot()).toEqual({
      memoId: ANA.memoId,
      phase: "playing",
    });
    set.ended(ANA.memoId, true);
    expect(set.player.snapshot()).toBe(null);
    set.player.press(ANA);
    await settled();
    expect(set.did).toEqual(["fetch Ana", "play Ana", "stop Ana", "play Ana"]);
  });

  it("spec 009 case 6: a press on Ben's memo stops Ana's and plays Ben's", async () => {
    const set = setUp();
    set.player.press(ANA);
    await set.fetched(AUDIO);
    set.player.press(BEN);
    await set.fetched(AUDIO);
    expect(set.did).toEqual([
      "fetch Ana",
      "play Ana",
      "stop Ana",
      "fetch Ben",
      "play Ben",
    ]);
  });

  it("pauses the memo pressed while it plays, and plays on from there at the next press", async () => {
    const set = setUp();
    expect(set.player.positionMs()).toBe(0);
    set.player.press(ANA);
    await set.fetched(AUDIO);
    set.player.press(ANA);
    expect(set.player.snapshot()?.phase).toBe("paused");
    expect(set.player.positionMs()).toBe(4_000);
    set.player.press(ANA);
    expect(set.player.snapshot()?.phase).toBe("playing");
    expect(set.did).toEqual(["fetch Ana", "play Ana", "pause Ana", "play Ana"]);
    set.ended(ANA.memoId, true);
    expect(set.player.snapshot()).toBe(null);
    expect(set.player.positionMs()).toBe(0);
  });

  it("jumps within the memo that plays, which plays on and still ends", async () => {
    const set = setUp();
    set.player.press(ANA);
    await set.fetched(AUDIO);
    set.player.seek(ANA.memoId, 9_000);
    expect(set.player.snapshot()?.phase).toBe("playing");
    expect(set.did).toEqual(["fetch Ana", "play Ana", "seek Ana 9000"]);
    set.ended(ANA.memoId, true);
    expect(set.player.snapshot()).toBe(null);
  });

  it("plays a paused memo on from where it is pressed", async () => {
    const set = setUp();
    set.player.press(ANA);
    await set.fetched(AUDIO);
    set.player.press(ANA);
    set.player.seek(ANA.memoId, 1_000);
    expect(set.player.snapshot()?.phase).toBe("playing");
    expect(set.did.slice(2)).toEqual([
      "pause Ana",
      "seek Ana 1000",
      "play Ana",
    ]);
  });

  it("jumps in no memo but the one that plays or is paused", async () => {
    const set = setUp();
    set.player.seek(ANA.memoId, 1_000);
    set.player.press(ANA);
    set.player.seek(ANA.memoId, 1_000);
    expect(set.player.snapshot()?.phase).toBe("loading");
    await set.fetched(AUDIO);
    set.player.seek(BEN.memoId, 1_000);
    set.ended(ANA.memoId, true);
    set.player.seek(ANA.memoId, 1_000);
    expect(set.player.snapshot()).toBe(null);
    expect(set.did).toEqual(["fetch Ana", "play Ana", "stop Ana"]);
  });

  it("gives up fetching a memo pressed again before it came", async () => {
    const set = setUp();
    set.player.press(ANA);
    set.player.press(ANA);
    expect(set.player.snapshot()).toBe(null);
    await set.fetched(AUDIO);
    expect(set.did).toEqual(["fetch Ana"]);
  });

  it("spec 009 case 6: a memo pressed over while it was fetched never plays", async () => {
    const set = setUp();
    set.player.press(ANA);
    const late = set.fetched(AUDIO);
    set.player.press(BEN);
    await late;
    expect(set.did).not.toContain("play Ana");
    await set.fetched(AUDIO);
    expect(set.did.at(-1)).toBe("play Ben");
  });

  it("spec 009 case 11: playing stops, and the sound goes, once the conversation no longer holds the memo", async () => {
    const set = setUp();
    set.player.press(ANA);
    await set.fetched(AUDIO);
    set.player.hold(new Set([BEN.memoId]));
    expect(set.player.snapshot()).toBe(null);
    expect(set.did.slice(-2)).toEqual(["stop Ana", "close Ana"]);
  });

  it("spec 009 case 12: a memo whose time is over is gone without asking, kept or not", async () => {
    const set = setUp();
    set.player.press(ANA);
    await set.fetched(AUDIO);
    set.player.stop();
    set.held.nowMs = ANA.expiresAtMs;
    set.player.press(ANA);
    set.player.press(BEN);
    await settled();
    expect(set.did.slice(-2)).toEqual(["gone Ana", "gone Ben"]);
    expect(set.player.snapshot()).toBe(null);
  });

  it("spec 009 case 16: a memo the server has no more is gone; one it did not answer for can be pressed again", async () => {
    const set = setUp();
    set.player.press(ANA);
    await set.fetched({ kind: "gone" });
    expect(set.did.at(-1)).toBe("gone Ana");
    set.player.press(BEN);
    await set.fetched({ kind: "failed" });
    expect(set.did.at(-1)).toBe("failed");
    expect(set.player.snapshot()).toBe(null);
    set.player.press(BEN);
    expect(set.did.at(-1)).toBe("fetch Ben");
  });

  it("says a sound that broke off could not be played", async () => {
    const set = setUp();
    set.player.press(ANA);
    await set.fetched(AUDIO);
    set.ended(ANA.memoId, false);
    expect(set.did.at(-1)).toBe("failed");
    expect(set.player.snapshot()).toBe(null);
  });
});
