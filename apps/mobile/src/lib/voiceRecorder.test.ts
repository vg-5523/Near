/**
 * Spec 009's cases about recording (`docs/specs/009-voice-memos.md`), named
 * `spec 009 case <n>`, with the phone's recorder and the server stood in for.
 */

import { describe, expect, it } from "vitest";
import type { VoiceState } from "@proximity/shared/protocol";
import type { VoiceClip, VoiceSendResult } from "./voice";
import { barsOf } from "./voiceLevels";
import { createVoiceRecorder, type VoiceDevice } from "./voiceRecorder";
import {
  VOICE_ROOM,
  answer,
  settled,
  voiceStateOf,
  type Answer,
} from "./voice.testing";

/** The waveform of every recording here. */
const HEARD = barsOf([4, 12]);

/** A recorder in the room, with everything around it in the test's hands. */
function setUp(state: VoiceState | null = voiceStateOf()) {
  const held = { nowMs: 10_000, state };
  const did: string[] = [];
  const sent: { roomId: string; clip: VoiceClip }[] = [];
  const allowed: Answer<boolean>[] = [];
  const began: Answer<boolean>[] = [];
  const results: Answer<VoiceSendResult>[] = [];
  const audio = { text: "AAAA" as string | null };
  let onEnd: (isWell: boolean) => void = () => undefined;
  const device: VoiceDevice = {
    allow: () => {
      allowed.push(answer());
      return allowed.at(-1)?.promise ?? Promise.resolve(false);
    },
    begin: (maxMs, end) => {
      did.push(`begin ${String(maxMs)}`);
      onEnd = end;
      began.push(answer());
      return began.at(-1)?.promise ?? Promise.resolve(false);
    },
    levels: () => [4, 12],
    finish: () => {
      did.push("finish");
      return Promise.resolve(audio.text);
    },
    discard: () => {
      did.push("discard");
      return Promise.resolve();
    },
  };
  const recorder = createVoiceRecorder({
    device,
    send: (roomId, clip) => {
      sent.push({ roomId, clip });
      results.push(answer());
      return results.at(-1)?.promise ?? Promise.resolve({ kind: "sent" });
    },
    nowMs: () => held.nowMs,
    serverNowMs: () => held.nowMs,
    voiceState: () => held.state,
  });
  recorder.roomHeld(VOICE_ROOM);
  const phase = () => recorder.snapshot().recording.phase;
  const told = () => recorder.snapshot().notice?.code ?? null;
  return {
    held,
    did,
    sent,
    audio,
    recorder,
    phase,
    told,
    allow: async (isAllowed: boolean) => {
      allowed.at(-1)?.give(isAllowed);
      await settled();
    },
    began: async (hasBegun: boolean) => {
      began.at(-1)?.give(hasBegun);
      await settled();
    },
    ends: async (isWell: boolean) => {
      onEnd(isWell);
      await settled();
    },
    result: async (result: VoiceSendResult) => {
      results.at(-1)?.give(result);
      await settled();
    },
  };
}

/** As `setUp`, with a recording going for `forMs`. */
async function recording(forMs = 9_000, state?: VoiceState) {
  const set = setUp(state);
  set.recorder.start();
  await set.allow(true);
  await set.began(true);
  set.held.nowMs += forMs;
  return set;
}

describe("spec 009: recording a voice memo", () => {
  it("spec 009 case 1: stops at the longest length and waits, sending nothing until Send is pressed", async () => {
    const set = await recording(30_040);
    expect(set.did).toEqual(["begin 30000"]);
    await set.ends(true);
    expect(set.recorder.snapshot()).toEqual({
      recording: {
        phase: "waiting",
        durationMs: 30_000,
        bars: HEARD,
        isAtMax: true,
      },
      notice: null,
    });
    expect(set.sent).toEqual([]);
    set.recorder.send();
    await settled();
    expect(set.sent).toEqual([
      {
        roomId: VOICE_ROOM,
        clip: { audio: "AAAA", durationMs: 30_000, bars: HEARD },
      },
    ]);
    expect(set.phase()).toBe("sending");
    await set.result({ kind: "sent" });
    expect(set.recorder.snapshot()).toEqual({
      recording: { phase: "idle" },
      notice: null,
    });
  });

  it("spec 009 case 3: at the limit, says when the next may be sent and does not touch the microphone", () => {
    const set = setUp(voiceStateOf({ nextAtMs: 10_001 }));
    set.recorder.start();
    expect(set.recorder.snapshot()).toEqual({
      recording: { phase: "idle" },
      notice: { code: "limit", sendLimit: 4, nextAtMs: 10_001 },
    });
    expect(set.did).toEqual([]);
    set.held.nowMs = 10_001;
    set.recorder.start();
    expect(set.phase()).toBe("starting");
  });

  it("spec 009 case 3: a recording refused at the limit waits, and the member is told", async () => {
    const set = await recording();
    set.recorder.send();
    await settled();
    set.held.state = voiceStateOf({ nextAtMs: 99_000 });
    await set.result({ kind: "refused", code: "TOO_MANY" });
    expect(set.recorder.snapshot()).toEqual({
      recording: {
        phase: "waiting",
        durationMs: 9_000,
        bars: HEARD,
        isAtMax: false,
      },
      notice: { code: "limit", sendLimit: 4, nextAtMs: 99_000 },
    });
  });

  it("spec 009 case 4: a discarded recording is sent to nobody and leaves nothing", async () => {
    const set = await recording(9_000);
    set.recorder.discard();
    await settled();
    expect(set.phase()).toBe("idle");
    expect(set.did.at(-1)).toBe("discard");
    set.recorder.send();
    await settled();
    expect(set.sent).toEqual([]);
  });

  it.each(["1-8", null])(
    "spec 009 case 10: a change of room to %s discards the recording, going or waiting, and says so",
    async (next) => {
      const going = await recording();
      going.recorder.roomHeld(next);
      const waiting = await recording();
      await waiting.ends(true);
      waiting.recorder.roomHeld(next);
      for (const set of [going, waiting]) {
        expect(set.phase()).toBe("idle");
        expect(set.told()).toBe("roomChanged");
        expect(set.did.at(-1)).toBe("discard");
        set.recorder.send();
        await settled();
        expect(set.sent).toEqual([]);
      }
    },
  );

  it("spec 009 case 10: a change of room while it is sent leaves the answer to the server, and never sends it to the new room", async () => {
    const refused = await recording();
    refused.recorder.send();
    await settled();
    refused.recorder.roomHeld("1-8");
    expect(refused.phase()).toBe("sending");
    await refused.result({ kind: "refused", code: "WRONG_ROOM" });
    const unanswered = await recording();
    unanswered.recorder.send();
    await settled();
    unanswered.recorder.roomHeld("1-8");
    await unanswered.result({ kind: "notSent" });
    for (const set of [refused, unanswered]) {
      expect(set.phase()).toBe("idle");
      expect(set.told()).toBe("roomChanged");
      expect(set.sent).toHaveLength(1);
    }
  });

  it("spec 009 case 14: with no room, or a server that takes none, nothing starts", () => {
    const noRoom = setUp();
    noRoom.recorder.roomHeld(null);
    for (const set of [
      noRoom,
      setUp(null),
      setUp(voiceStateOf({ isOn: false })),
    ]) {
      set.recorder.start();
      expect(set.phase()).toBe("idle");
    }
  });

  it("spec 009 case 15: with no microphone, says so and records nothing", async () => {
    const set = setUp();
    set.recorder.start();
    await set.allow(false);
    expect(set.phase()).toBe("idle");
    expect(set.told()).toBe("noMicrophone");
    expect(set.did).not.toContain("begin 30000");
  });

  it("stops and waits when the app is put away, but not for the phone's own question", async () => {
    const asked = setUp();
    asked.recorder.start();
    asked.recorder.putAway();
    await asked.allow(true);
    await asked.began(true);
    expect(asked.phase()).toBe("recording");
    asked.recorder.putAway();
    expect(asked.phase()).toBe("waiting");

    const early = setUp();
    early.recorder.start();
    await early.allow(true);
    early.recorder.putAway();
    await early.began(true);
    expect(early.phase()).toBe("waiting");
    expect(early.sent).toEqual([]);
  });

  it("keeps a recording that can be sent a moment later, and lets go of one that cannot or may have been sent", async () => {
    const kept: VoiceSendResult[] = [
      { kind: "notSent" },
      { kind: "refused", code: "SERVER_FULL" },
      { kind: "refused", code: "NO_UPLOAD" },
    ];
    const left: VoiceSendResult[] = [
      { kind: "unknown" },
      { kind: "refused", code: "TOO_BIG" },
      { kind: "refused", code: "OFF" },
    ];
    for (const result of [...kept, ...left]) {
      const set = await recording();
      set.recorder.send();
      await settled();
      await set.result(result);
      expect(set.phase()).toBe(kept.includes(result) ? "waiting" : "idle");
      expect(set.told()).not.toBe(null);
    }
  });

  it("says a recording that did not start, broke off or cannot be read did not work", async () => {
    const unstarted = setUp();
    unstarted.recorder.start();
    await unstarted.allow(true);
    await unstarted.began(false);
    const broken = await recording();
    await broken.ends(false);
    const unread = await recording();
    unread.audio.text = null;
    unread.recorder.send();
    await settled();
    for (const set of [unstarted, broken, unread]) {
      expect(set.phase()).toBe("idle");
      expect(set.told()).toBe("recordFailed");
      expect(set.sent).toEqual([]);
    }
  });

  it("lets go of a recording discarded while it was starting", async () => {
    const set = setUp();
    set.recorder.start();
    await set.allow(true);
    set.recorder.discard();
    await set.began(true);
    expect(set.phase()).toBe("idle");
    expect(set.did.at(-1)).toBe("discard");
  });

  it("begins a second recording only once the one discarded before it is over", async () => {
    const set = setUp();
    set.recorder.start();
    await set.allow(true);
    set.recorder.discard();
    set.recorder.start();
    await set.allow(true);
    expect(set.did).toEqual(["begin 30000"]);
    await set.began(true);
    expect(set.did).toEqual(["begin 30000", "discard", "begin 30000"]);
    expect(set.phase()).toBe("starting");
    await set.began(true);
    expect(set.phase()).toBe("recording");
    expect(set.did).toHaveLength(3);
  });
});
