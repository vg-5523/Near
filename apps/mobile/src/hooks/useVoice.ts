/**
 * Voice memos for the room page (`docs/specs/009-voice-memos.md`): the
 * recorder and the player, wired to the connection, the room the page holds
 * and the conversation's lines.
 *
 * The rules are `voiceRecorder.ts`'s and `voicePlayer.ts`'s. This tells them
 * what they cannot see: the room held, the app put away, and which memos the
 * conversation still holds as playable. A memo whose time is over is marked
 * gone in the conversation by a timer here, and the player lets go of it as
 * it does of any other memo no longer held. Nothing plays while the
 * microphone is on.
 *
 * Lifecycle: the recorder and the player live as long as the page and its
 * connection; closing them discards a recording and leaves no file.
 */

import type { RoomState, VoiceMemo } from "@proximity/shared/protocol";
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { AppState } from "react-native";
import type { LogEntry } from "../lib/messageLog";
import type { RoomPageActions, VoiceInputs } from "../lib/roomPage";
import { serverNowMs } from "../lib/serverClock";
import {
  VOICE_SOURCE,
  fetchVoice,
  firstToExpire,
  sendVoice,
} from "../lib/voice";
import { createVoicePlayer, type VoicePlayer } from "../lib/voicePlayer";
import {
  createVoiceRecorder,
  type RecorderSnapshot,
  type VoiceNotice,
  type VoiceRecorder,
} from "../lib/voiceRecorder";
import { openVoiceSound } from "../lib/voiceSound";
import { useAppServices } from "./appServices";
import { useFeatureState } from "./useFeatureState";
import { useVoiceDevice } from "./useVoiceDevice";

/** The page's voice memo keys. */
type VoiceActions = Pick<
  RoomPageActions,
  | "recordVoice"
  | "sendVoice"
  | "discardVoice"
  | "closeVoiceNotice"
  | "playVoice"
  | "seekVoice"
  | "voicePositionMs"
  | "voiceLevels"
>;

/** What the page draws of voice memos, and what its keys call: the same object until the connection changes. */
export interface Voice {
  readonly inputs: VoiceInputs;
  readonly actions: VoiceActions;
}

const NOTHING_RECORDED: RecorderSnapshot = {
  recording: { phase: "idle" },
  notice: null,
};

function neverChanges() {
  return () => undefined;
}

/** The memos of `entries` that can still be played. */
function playable(entries: readonly LogEntry[]): readonly VoiceMemo[] {
  return entries.flatMap((entry) =>
    entry.kind === "voice" && !entry.isGone ? [entry.memo] : [],
  );
}

/** The voice memos of the room the page holds. `markGone` marks a memo's line as gone. */
export function useVoice(
  roomState: RoomState | null,
  entries: readonly LogEntry[],
  markGone: (memoId: string) => void,
): Voice {
  const { client } = useAppServices();
  const device = useVoiceDevice();
  const state = useFeatureState(roomState, VOICE_SOURCE);
  const roomId = roomState?.room?.id ?? null;
  const [recorder, setRecorder] = useState<VoiceRecorder | null>(null);
  const [player, setPlayer] = useState<VoicePlayer | null>(null);
  const [playNotice, setPlayNotice] = useState<VoiceNotice | null>(null);
  // Read at a press and as an answer arrives, never from the render.
  const now = useRef({ state, entries });
  useLayoutEffect(() => {
    now.current = { state, entries };
  }, [state, entries]);

  useEffect(() => {
    if (client === null) {
      return undefined;
    }
    const serverNow = () =>
      serverNowMs(client.snapshot().lastWelcome, Date.now());
    const madePlayer = createVoicePlayer({
      fetch: (memo) => fetchVoice(client, memo),
      open: openVoiceSound,
      serverNowMs: serverNow,
      onGone: markGone,
      onFailed: () => {
        setPlayNotice({ code: "playFailed" });
      },
    });
    const madeRecorder =
      device === null
        ? null
        : createVoiceRecorder({
            device,
            send: (sentRoomId, clip) => sendVoice(client, sentRoomId, clip),
            nowMs: () => Date.now(),
            serverNowMs: serverNow,
            voiceState: () => now.current.state,
          });
    setPlayer(madePlayer);
    setRecorder(madeRecorder);
    const putAway = AppState.addEventListener("change", (next) => {
      if (next === "background") {
        madeRecorder?.putAway();
        madePlayer.stop();
      }
    });
    return () => {
      putAway.remove();
      madeRecorder?.close();
      madePlayer.close();
      setPlayer(null);
      setRecorder(null);
    };
  }, [client, device, markGone]);

  useEffect(() => {
    recorder?.roomHeld(roomId);
  }, [recorder, roomId]);

  useEffect(() => {
    const memos = playable(entries);
    player?.hold(new Set(memos.map((memo) => memo.memoId)));
    const next = firstToExpire(memos);
    if (client === null || next === undefined) {
      return undefined;
    }
    const leftMs =
      next.expiresAtMs - serverNowMs(client.snapshot().lastWelcome, Date.now());
    const timer = setTimeout(
      () => {
        markGone(next.memoId);
      },
      Math.max(0, leftMs),
    );
    return () => {
      clearTimeout(timer);
    };
  }, [client, player, entries, markGone]);

  const { recording, notice } = useSyncExternalStore(
    recorder?.subscribe ?? neverChanges,
    recorder?.snapshot ?? (() => NOTHING_RECORDED),
    () => NOTHING_RECORDED,
  );
  const playing = useSyncExternalStore(
    player?.subscribe ?? neverChanges,
    player?.snapshot ?? (() => null),
    () => null,
  );

  const actions = useMemo<VoiceActions>(
    () => ({
      recordVoice: () => {
        setPlayNotice(null);
        player?.stop();
        recorder?.start();
      },
      sendVoice: () => {
        recorder?.send();
      },
      discardVoice: () => {
        recorder?.discard();
      },
      closeVoiceNotice: () => {
        setPlayNotice(null);
        recorder?.dismiss();
      },
      playVoice: (key) => {
        const phase = recorder?.snapshot().recording.phase;
        const memo = playable(now.current.entries).find(
          (each) => each.memoId === key,
        );
        if (
          memo !== undefined &&
          phase !== "starting" &&
          phase !== "recording"
        ) {
          setPlayNotice(null);
          player?.press(memo);
        }
      },
      seekVoice: (key, positionMs) => {
        player?.seek(key, positionMs);
      },
      voicePositionMs: () => player?.positionMs() ?? 0,
      voiceLevels: () => device?.levels() ?? [],
    }),
    [device, player, recorder],
  );

  const canRecord =
    recorder !== null && roomId !== null && state?.isOn === true;
  const inputs = useMemo<VoiceInputs>(
    () => ({ canRecord, recording, notice: notice ?? playNotice, playing }),
    [canRecord, recording, notice, playNotice, playing],
  );
  return { inputs, actions };
}
