/**
 * Playing voice memos (`docs/specs/009-voice-memos.md`, rules 5, 6, 8 and 9),
 * with the phone's own sound behind `open` and the server behind `fetch`.
 *
 * Only a press plays. One memo plays at a time: a press on another stops the
 * first, and a press on the one playing stops it. A memo's audio is fetched
 * at its first press and kept for a replay, for as long as the conversation
 * holds the memo as playable (`hold`); then its sound is closed, which stops
 * it and leaves nothing of it on the phone.
 *
 * Owns: which memo plays, and the sounds kept.
 * Invariants: after each wait it checks that the memo it waited for is still
 * the one pressed last.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import type { VoiceMemo } from "@proximity/shared/protocol";
import type { VoiceFetchResult } from "./voice";

/** One memo's audio, ready to play on this phone. No call rejects or throws. */
export interface VoiceSound {
  /** Plays from the start. `onEnd` is told once, with whether it played to its end, unless it is stopped first. */
  readonly play: (onEnd: (isWell: boolean) => void) => void;
  readonly stop: () => void;
  /** Stops, and leaves nothing of the sound on the phone. */
  readonly close: () => void;
}

/** The memo that plays, or is being fetched to play. */
export interface PlayingMemo {
  readonly memoId: string;
  readonly phase: "loading" | "playing";
}

/** What the player is made from. */
export interface PlayerParts {
  readonly fetch: (memo: VoiceMemo) => Promise<VoiceFetchResult>;
  /** Makes the sound of a memo's audio, base64; `null` when it cannot. */
  readonly open: (memoId: string, audio: string) => Promise<VoiceSound | null>;
  readonly serverNowMs: () => number;
  /** Told of a memo that can no longer be played. */
  readonly onGone: (memoId: string) => void;
  /** Told when a memo could not be played this time. */
  readonly onFailed: () => void;
}

/** Plays voice memos for one screen. */
export interface VoicePlayer {
  /** The memo that plays; the same object until it changes. */
  readonly snapshot: () => PlayingMemo | null;
  /** Calls `listener` whenever the snapshot changes. Returns the way to stop. */
  readonly subscribe: (listener: () => void) => () => void;
  /** Plays `memo`, or stops it when it is the one playing. */
  readonly press: (memo: VoiceMemo) => void;
  /** Stops whatever plays. */
  readonly stop: () => void;
  /** Notes the memos that can be played now: every other is stopped and forgotten. */
  readonly hold: (memoIds: ReadonlySet<string>) => void;
  /** Forgets everything; the player is not used after it. */
  readonly close: () => void;
}

/** A player for one screen. */
export function createVoicePlayer(parts: PlayerParts): VoicePlayer {
  const listeners = new Set<() => void>();
  const sounds = new Map<string, VoiceSound>();
  let playing: PlayingMemo | null = null;
  /** Counts the presses, so that an answer for one left behind is known. */
  let run = 0;

  function set(next: PlayingMemo | null): void {
    if (next === playing) {
      return;
    }
    playing = next;
    for (const listener of [...listeners]) {
      listener();
    }
  }

  function stop(): void {
    run += 1;
    if (playing !== null) {
      sounds.get(playing.memoId)?.stop();
      set(null);
    }
  }

  /** The memo's sound, fetched when it is not kept; `null` when there is none, with whoever must know told. */
  async function soundOf(
    memo: VoiceMemo,
    mine: number,
  ): Promise<VoiceSound | null> {
    const kept = sounds.get(memo.memoId);
    if (kept !== undefined) {
      return kept;
    }
    const fetched = await parts.fetch(memo);
    if (mine !== run) {
      return null;
    }
    if (fetched.kind === "gone") {
      stop();
      parts.onGone(memo.memoId);
      return null;
    }
    const sound =
      fetched.kind === "audio"
        ? await parts.open(memo.memoId, fetched.audio)
        : null;
    if (mine !== run) {
      sound?.close();
      return null;
    }
    if (sound === null) {
      stop();
      parts.onFailed();
      return null;
    }
    sounds.set(memo.memoId, sound);
    return sound;
  }

  async function play(memo: VoiceMemo): Promise<void> {
    run += 1;
    const mine = run;
    const { memoId } = memo;
    set({ memoId, phase: "loading" });
    const sound = await soundOf(memo, mine);
    if (sound === null || mine !== run) {
      return;
    }
    set({ memoId, phase: "playing" });
    sound.play((isWell) => {
      if (mine !== run) {
        return;
      }
      stop();
      if (!isWell) {
        parts.onFailed();
      }
    });
  }

  return {
    snapshot: () => playing,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    press(memo) {
      const wasPlaying = playing?.memoId === memo.memoId;
      stop();
      if (wasPlaying) {
        return;
      }
      if (parts.serverNowMs() >= memo.expiresAtMs) {
        parts.onGone(memo.memoId);
        return;
      }
      void play(memo);
    },
    stop,
    hold(memoIds) {
      if (playing !== null && !memoIds.has(playing.memoId)) {
        stop();
      }
      for (const [memoId, sound] of sounds) {
        if (!memoIds.has(memoId)) {
          sounds.delete(memoId);
          sound.close();
        }
      }
    },
    close() {
      listeners.clear();
      stop();
      for (const sound of sounds.values()) {
        sound.close();
      }
      sounds.clear();
    },
  };
}
