/**
 * The phone's recorder for voice memos, as `VoiceDevice` (`lib/voiceRecorder.ts`).
 *
 * It records at `VOICE_SETTINGS`, small enough to send in a second or two. A
 * phone whose encoder refuses those settings fails as the recorder is made
 * ready, and then `PROVEN_SETTINGS` is tried, the library's own preset, whose
 * 30 seconds the server takes too.
 *
 * The recording is one file in the app's cache, written over by the next and
 * deleted as soon as it has been read or discarded. The audio mode allows
 * recording only from a recording's start to its end: while it does, iOS
 * plays sound through the earpiece.
 *
 * The library tells the end of a recording by an event, after its `stop` has
 * resolved; a stop not told of within `FINISH_WAIT_MS` is taken as ended.
 *
 * Lifecycle: the recorder is the library's hook's, released with the screen.
 */

import {
  RecordingPresets,
  getRecordingPermissionsAsync,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  type AudioRecorder,
  type RecordingOptions,
} from "expo-audio";
import { useMemo } from "react";
import { log as rootLog } from "../lib/log";
import { PLAYING_MODE } from "../lib/playingMode";
import { deleteFile, readFile } from "../lib/voiceFile";
import { LEVEL_EVERY_MS, levelOf } from "../lib/voiceLevels";
import type { VoiceDevice } from "../lib/voiceRecorder";

const log = rootLog.child({ module: "voiceDevice" });

const MS_PER_S = 1_000;

/** How long a stopped recording waits for the library's word that it ended. */
const FINISH_WAIT_MS = 1_500;

const PROVEN_SETTINGS: RecordingOptions = {
  ...RecordingPresets.HIGH_QUALITY,
  fileName: "voice-memo",
  isMeteringEnabled: true,
};

const VOICE_SETTINGS: RecordingOptions = {
  ...PROVEN_SETTINGS,
  sampleRate: 24_000,
  numberOfChannels: 1,
  bitRate: 32_000,
};

/** One recording, from its start until it has been read or discarded. */
interface Recording {
  readonly uri: string | null;
  /** Resolves once the library says the recording ended, to whether it ended well. */
  readonly ended: Promise<boolean>;
  /** Takes the end as come. */
  readonly end: (isWell: boolean) => void;
  hasEnded: boolean;
  isStopping: boolean;
}

/** Runs `step`; resolves to whether it succeeded, and logs why it did not. */
async function didRun(
  what: string,
  step: () => Promise<unknown>,
): Promise<boolean> {
  try {
    await step();
    return true;
  } catch (error: unknown) {
    log.warn("voice recorder step failed", { what, error });
    return false;
  }
}

function deviceOf(recorder: AudioRecorder): VoiceDevice {
  let current: Recording | null = null;
  let levels: readonly number[] = [];

  /** Takes a level every `LEVEL_EVERY_MS`, until the returned call. */
  function hear(): () => void {
    levels = [];
    const timer = setInterval(() => {
      try {
        levels = [...levels, levelOf(recorder.getStatus().metering)];
      } catch (error: unknown) {
        log.debug("voice recorder gave no level", { error });
        clearInterval(timer);
      }
    }, LEVEL_EVERY_MS);
    return () => {
      clearInterval(timer);
    };
  }

  /** Stops `recording` if it has not ended, and gives the phone's sound back. Resolves to whether it ended well. */
  async function stop(recording: Recording): Promise<boolean> {
    if (!recording.hasEnded) {
      recording.isStopping = true;
      if (!(await didRun("stop", () => recorder.stop()))) {
        recording.end(false);
      }
      setTimeout(() => {
        recording.end(true);
      }, FINISH_WAIT_MS);
    }
    const isWell = await recording.ended;
    await didRun("playing mode", () => setAudioModeAsync(PLAYING_MODE));
    return isWell;
  }

  return {
    async allow() {
      try {
        const now = await getRecordingPermissionsAsync();
        return now.granted || !now.canAskAgain
          ? now.granted
          : (await requestRecordingPermissionsAsync()).granted;
      } catch (error: unknown) {
        log.warn("microphone permission failed", { error });
        return false;
      }
    },
    async begin(maxMs, onEnd) {
      const isReady =
        (await didRun("recording mode", () =>
          setAudioModeAsync({ ...PLAYING_MODE, allowsRecording: true }),
        )) &&
        ((await didRun("prepare", () =>
          recorder.prepareToRecordAsync(VOICE_SETTINGS),
        )) ||
          (await didRun("prepare, proven settings", () =>
            recorder.prepareToRecordAsync(PROVEN_SETTINGS),
          )));
      if (!isReady) {
        await didRun("playing mode", () => setAudioModeAsync(PLAYING_MODE));
        return false;
      }
      const stopHearing = hear();
      let resolveEnded: (isWell: boolean) => void = () => undefined;
      const recording: Recording = {
        uri: recorder.uri,
        ended: new Promise((resolve) => {
          resolveEnded = resolve;
        }),
        hasEnded: false,
        isStopping: false,
        end: (isWell) => {
          if (recording.hasEnded) {
            return;
          }
          recording.hasEnded = true;
          stopHearing();
          subscription.remove();
          resolveEnded(isWell);
          if (!recording.isStopping) {
            onEnd(isWell);
          }
        },
      };
      const subscription = recorder.addListener(
        "recordingStatusUpdate",
        (status) => {
          if (status.isFinished) {
            recording.end(!status.hasError);
          }
        },
      );
      current = recording;
      const hasBegun = await didRun("record", () => {
        recorder.record({ forDuration: maxMs / MS_PER_S });
        return Promise.resolve();
      });
      if (!hasBegun) {
        recording.isStopping = true;
        recording.end(false);
        await didRun("playing mode", () => setAudioModeAsync(PLAYING_MODE));
      }
      return hasBegun;
    },
    levels: () => levels,
    async finish() {
      const recording = current;
      current = null;
      if (recording === null) {
        return null;
      }
      const isWell = await stop(recording);
      const { uri } = recording;
      if (uri === null) {
        return null;
      }
      let audio = "";
      if (isWell) {
        await didRun("read", async () => {
          audio = await readFile(uri);
        });
      }
      deleteFile(uri);
      return audio === "" ? null : audio;
    },
    async discard() {
      const recording = current;
      current = null;
      if (recording !== null) {
        await stop(recording);
        if (recording.uri !== null) {
          deleteFile(recording.uri);
        }
      }
    },
  };
}

/** The phone's recorder, the same object for the screen's life. */
export function useVoiceDevice(): VoiceDevice | null {
  const recorder = useAudioRecorder(PROVEN_SETTINGS);
  return useMemo(() => deviceOf(recorder), [recorder]);
}
