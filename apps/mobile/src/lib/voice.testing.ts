/** What the voice memo tests share: a memo, what a member may do, and answers given by hand. */

import {
  VOICE_BARS,
  type VoiceMemo,
  type VoiceState,
} from "@proximity/shared/protocol";

/** The room the tests' memos are sent to. */
export const VOICE_ROOM = "1-7";

/** A waveform, the same for every memo of the tests. */
export const BARS: readonly number[] = Array.from(
  { length: VOICE_BARS },
  (_, i) => i % 16,
);

/** A memo sent at 1,000 that can be played until 61,000, with `change` applied. */
export function voiceMemo(change: Partial<VoiceMemo> = {}): VoiceMemo {
  return {
    memoId: "a".repeat(32),
    roomId: VOICE_ROOM,
    memberKey: "m2",
    nickname: "Amber Fox",
    sentAtMs: 1_000,
    durationMs: 12_000,
    bars: BARS,
    sizeBytes: 100_000,
    expiresAtMs: 61_000,
    ...change,
  };
}

/** What a member may do on a server that takes memos, with `change` applied. */
export function voiceStateOf(change: Partial<VoiceState> = {}): VoiceState {
  return {
    roomId: VOICE_ROOM,
    isOn: true,
    maxDurationMs: 30_000,
    sendLimit: 4,
    sendWindowMs: 300_000,
    nextAtMs: null,
    ...change,
  };
}

/** A promise the test settles by hand. */
export interface Answer<T> {
  readonly promise: Promise<T>;
  readonly give: (value: T) => void;
}

/** A promise settled by `give`. */
export function answer<T>(): Answer<T> {
  let give: (value: T) => void = () => undefined;
  const promise = new Promise<T>((resolve) => {
    give = resolve;
  });
  return { promise, give };
}

/** Runs every promise callback that is due. */
export async function settled(): Promise<void> {
  for (let i = 0; i < 20; i += 1) {
    await Promise.resolve();
  }
}
