/**
 * The recording trial: asks for the microphone, records one clip at the audio
 * library's high-quality preset until Stop or the 30-second limit, and plays it
 * back, keeping a readout of what each step answered (DIAG(audio-trial)).
 *
 * The library is handed in already loaded, so the screen can say when Expo Go
 * lacks its native module instead of failing on an import. Only types are
 * imported from it here.
 *
 * The clip is written under one fixed file name in the app's cache folder, so a
 * new recording replaces the last. Neither the library nor this trial deletes
 * the file when the screen closes: it stays in Expo Go's cache until the next
 * recording replaces it or the system clears the cache. Nothing is sent.
 *
 * Owns: the trial's phase, its readout, its one player and its timers.
 * Lifecycle: leaving the screen clears the timers, releases the player and sets
 * an audio mode that does not allow recording: on iOS the `.playback` category,
 * mixing with other apps; on Android no audio focus asked, so it mixes with
 * other apps too. A recording start that the screen's closing interrupts sets
 * that mode again when its wait ends. The library's hook releases the recorder
 * with the screen: on iOS a recording in progress is stopped and its file
 * finished; on Android the recorder is released without a stop, which leaves
 * an unfinished file.
 */

import type * as ExpoAudio from "expo-audio";
import type {
  AudioMode,
  AudioPlayer,
  AudioRecorder,
  AudioStatus,
  PermissionResponse,
  RecorderState,
  RecordingOptions,
  RecordingStatus,
} from "expo-audio";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { log as rootLog } from "../lib/log";
import { failureText } from "./audioTrialReadout";

const log = rootLog.child({ module: "audioTrial" });

/** The audio library's exports. */
export type AudioLibrary = typeof ExpoAudio;

/** The longest recording, in seconds: the recorder stops by itself there. */
export const RECORDING_LIMIT_S = 30;

/** How often the recorder's own status is read while it records. */
const POLL_MS = 250;

/** How long a pressed stop waits for the recorder's own report that it finished. */
const FINISH_WAIT_MS = 1500;

/** The name the clip is written under, without its extension. */
const CLIP_FILE_NAME = "audio-trial";

/**
 * The audio mode while the trial records and plays: recording allowed, which
 * iOS requires before it records, and sound in silent mode. Every field is
 * given, at the library's documented default where the trial has no need of
 * its own, since the library's web types take a whole mode.
 */
const TRIAL_MODE: AudioMode = {
  allowsRecording: true,
  playsInSilentMode: true,
  interruptionMode: "mixWithOthers",
  shouldPlayInBackground: false,
  shouldRouteThroughEarpiece: false,
};

/** The audio mode the trial leaves behind: the same, with recording no longer allowed. */
const LEAVING_MODE: AudioMode = { ...TRIAL_MODE, allowsRecording: false };

/** Where the trial stands. */
export type TrialPhase =
  "idle" | "asking" | "preparing" | "recording" | "stopping" | "recorded";

/** How a recording ended. */
export type StopCause = "stopPressed" | "byItself" | "recorderError";

/** How the end was noticed: the recorder's own report, or the wait after a pressed stop running out. */
export type StopSeenBy = "event" | "waitEnded";

/** The microphone permission's answers: the check made first, and the request when one was made. */
export interface PermissionReadout {
  readonly check: PermissionResponse | null;
  readonly request: PermissionResponse | null;
}

/** What the recorder said about the clip once it ended. */
export interface ClipReadout {
  readonly cause: StopCause;
  readonly seenBy: StopSeenBy;
  readonly recorderError: string | null;
  readonly uri: string | null;
  readonly sizeBytes: number | null;
  /**
   * The time recording the recorder gave at its last reading while it
   * recorded. Both platforms count it on the system clock from the start of
   * the recording, so it is not a measure of the sound written.
   */
  readonly lastReadingMs: number;
  /** The time this screen's clock counted from just before the recording started to the moment its end was noticed. */
  readonly wallMs: number;
}

/** What the player said while playing the clip back. */
export interface PlaybackReadout {
  /** The clip's size as the recorder gave it again when Play back was pressed. */
  readonly sizeAtPlayBytes: number | null;
  readonly hasStarted: boolean;
  readonly isPlaying: boolean;
  readonly hasFinished: boolean;
  /** The clip's length as the player read it, in seconds. */
  readonly durationS: number | null;
  readonly error: string | null;
}

/** A step that failed, with the failure's exact text. */
export interface TrialFailure {
  readonly step: string;
  readonly text: string;
}

/** The trial's readout and its three actions. */
export interface AudioTrial {
  readonly phase: TrialPhase;
  readonly preset: RecordingOptions;
  readonly permission: PermissionReadout;
  /** The recorder's status at its last reading while it recorded. */
  readonly latest: RecorderState | null;
  readonly clip: ClipReadout | null;
  readonly playback: PlaybackReadout | null;
  readonly failures: readonly TrialFailure[];
  readonly record: () => void;
  readonly stop: () => void;
  readonly play: () => void;
}

/** What the trial's callbacks share between renders. */
interface LiveState {
  isMounted: boolean;
  phase: TrialPhase;
  hasStarted: boolean;
  isStopRequested: boolean;
  isFinished: boolean;
  lastReadingMs: number;
  startedAtMs: number;
  poll: ReturnType<typeof setInterval> | null;
  finishWait: ReturnType<typeof setTimeout> | null;
  player: AudioPlayer | null;
  playerSubscription: { remove(): void } | null;
}

/** What the trial's parts are handed: the shared state and the two ways to report. */
interface TrialTools {
  readonly live: LiveState;
  readonly goTo: (next: TrialPhase) => void;
  readonly note: (step: string, error: unknown) => void;
}

/**
 * Whether the screen has closed. A call, so that a check after an `await` is
 * read afresh rather than taken as already known.
 */
function hasLeft(live: LiveState): boolean {
  return !live.isMounted;
}

/** Sets the audio mode the trial leaves behind; a failure is logged, since the screen that would show it has closed. */
function leaveRecordingMode(audio: AudioLibrary): void {
  audio.setAudioModeAsync(LEAVING_MODE).catch((error: unknown) => {
    log.warn("audio trial could not reset the audio mode", {
      text: failureText(error),
    });
  });
}

function clearTimers(live: LiveState): void {
  if (live.poll !== null) {
    clearInterval(live.poll);
    live.poll = null;
  }
  if (live.finishWait !== null) {
    clearTimeout(live.finishWait);
    live.finishWait = null;
  }
}

function releasePlayer(live: LiveState): void {
  live.playerSubscription?.remove();
  live.playerSubscription = null;
  live.player?.remove();
  live.player = null;
}

function readPlayback(
  previous: PlaybackReadout,
  status: AudioStatus,
): PlaybackReadout {
  return {
    sizeAtPlayBytes: previous.sizeAtPlayBytes,
    hasStarted: previous.hasStarted || status.playing,
    isPlaying: status.playing,
    hasFinished: previous.hasFinished || status.didJustFinish,
    durationS:
      status.isLoaded && status.duration > 0
        ? status.duration
        : previous.durationS,
    error: status.error ?? previous.error,
  };
}

/** The trial's shared state, its phase and its failures. */
function useTrialTools(audio: AudioLibrary) {
  const live = useRef<LiveState>({
    isMounted: false,
    phase: "idle",
    hasStarted: false,
    isStopRequested: false,
    isFinished: false,
    lastReadingMs: 0,
    startedAtMs: 0,
    poll: null,
    finishWait: null,
    player: null,
    playerSubscription: null,
  }).current;
  const [phase, setPhase] = useState<TrialPhase>("idle");
  const [failures, setFailures] = useState<readonly TrialFailure[]>([]);

  const goTo = useCallback(
    (next: TrialPhase) => {
      live.phase = next;
      setPhase(next);
    },
    [live],
  );

  const note = useCallback((step: string, error: unknown) => {
    const text = failureText(error);
    log.warn("audio trial step failed", { step, text });
    setFailures((previous) => [...previous, { step, text }]);
  }, []);

  useEffect(() => {
    live.isMounted = true;
    return () => {
      live.isMounted = false;
      clearTimers(live);
      releasePlayer(live);
      leaveRecordingMode(audio);
    };
  }, [audio, live]);

  const clearFailures = useCallback(() => {
    setFailures([]);
  }, []);

  const tools: TrialTools = useMemo(
    () => ({ live, goTo, note }),
    [goTo, live, note],
  );
  return { tools, phase, failures, clearFailures };
}

/** The trial's playback: one player at a time, made fresh for each Play back. */
function usePlayback(audio: AudioLibrary, { live, note }: TrialTools) {
  const [playback, setPlayback] = useState<PlaybackReadout | null>(null);

  const startPlayback = useCallback(
    (uri: string, sizeAtPlayBytes: number | null) => {
      releasePlayer(live);
      setPlayback({
        sizeAtPlayBytes,
        hasStarted: false,
        isPlaying: false,
        hasFinished: false,
        durationS: null,
        error: null,
      });
      try {
        const player = audio.createAudioPlayer({ uri });
        live.player = player;
        live.playerSubscription = player.addListener(
          "playbackStatusUpdate",
          (status: AudioStatus) => {
            if (live.player !== player) {
              return;
            }
            setPlayback((previous) =>
              previous === null ? previous : readPlayback(previous, status),
            );
          },
        );
        player.play();
      } catch (error) {
        note("playing the clip back", error);
      }
    },
    [audio, live, note],
  );

  const clearPlayback = useCallback(() => {
    releasePlayer(live);
    setPlayback(null);
  }, [live]);

  return { playback, startPlayback, clearPlayback };
}

/**
 * The end of a recording: noticed from the recorder's own report, or from the
 * wait after a pressed stop, whichever comes first, and read once.
 */
function useRecordingEnd(recorder: AudioRecorder, tools: TrialTools) {
  const { live, goTo, note } = tools;
  const [clip, setClip] = useState<ClipReadout | null>(null);

  const finish = useCallback(
    (cause: StopCause, seenBy: StopSeenBy, recorderError: string | null) => {
      if (live.isFinished || !live.hasStarted) {
        return;
      }
      live.isFinished = true;
      clearTimers(live);
      let status: RecorderState | null = null;
      try {
        status = recorder.getStatus();
      } catch (error) {
        note("reading the clip's status", error);
      }
      setClip({
        cause,
        seenBy,
        recorderError,
        uri: status?.url ?? recorder.uri,
        sizeBytes: status === null ? null : status.fileSize,
        lastReadingMs: live.lastReadingMs,
        wallMs: Date.now() - live.startedAtMs,
      });
      goTo("recorded");
    },
    [goTo, live, note, recorder],
  );

  useEffect(() => {
    const subscription = recorder.addListener(
      "recordingStatusUpdate",
      (status: RecordingStatus) => {
        if (!status.isFinished) {
          return;
        }
        const cause: StopCause = status.hasError
          ? "recorderError"
          : live.isStopRequested
            ? "stopPressed"
            : "byItself";
        finish(cause, "event", status.error);
      },
    );
    return () => {
      subscription.remove();
    };
  }, [finish, live, recorder]);

  const stop = useCallback(() => {
    if (live.phase !== "recording" || live.isStopRequested) {
      return;
    }
    live.isStopRequested = true;
    goTo("stopping");
    void (async () => {
      try {
        await recorder.stop();
      } catch (error) {
        note("stopping the recording", error);
      }
      if (hasLeft(live) || live.isFinished) {
        return;
      }
      live.finishWait = setTimeout(() => {
        live.finishWait = null;
        finish("stopPressed", "waitEnded", null);
      }, FINISH_WAIT_MS);
    })();
  }, [finish, goTo, live, note, recorder]);

  return { clip, setClip, stop };
}

/**
 * Starting a recording: the microphone's permission, asked only when not yet
 * allowed and the phone may still ask; the audio mode; the recorder prepared;
 * and the recording started with the limit, then read every `POLL_MS`.
 */
function useRecordingStart(
  audio: AudioLibrary,
  recorder: AudioRecorder,
  tools: TrialTools,
  onStart: () => void,
) {
  const { live, goTo, note } = tools;
  const [permission, setPermission] = useState<PermissionReadout>({
    check: null,
    request: null,
  });
  const [latest, setLatest] = useState<RecorderState | null>(null);

  const startPoll = useCallback(() => {
    live.poll = setInterval(() => {
      try {
        const status = recorder.getStatus();
        if (status.isRecording) {
          live.lastReadingMs = status.durationMillis;
          setLatest(status);
        }
      } catch (error) {
        clearTimers(live);
        note("reading the recorder's status while recording", error);
      }
    }, POLL_MS);
  }, [live, note, recorder]);

  const askForMicrophone = useCallback(async (): Promise<boolean> => {
    const check = await audio.getRecordingPermissionsAsync();
    setPermission({ check, request: null });
    if (check.granted || !check.canAskAgain) {
      return check.granted;
    }
    const request = await audio.requestRecordingPermissionsAsync();
    setPermission({ check, request });
    return request.granted;
  }, [audio]);

  const record = useCallback(() => {
    if (live.phase !== "idle" && live.phase !== "recorded") {
      return;
    }
    onStart();
    setLatest(null);
    setPermission({ check: null, request: null });
    goTo("asking");
    let step = "asking for the microphone";
    void (async () => {
      try {
        const isGranted = await askForMicrophone();
        if (hasLeft(live)) {
          return;
        }
        if (!isGranted) {
          goTo("idle");
          return;
        }
        goTo("preparing");
        step = "setting the audio mode";
        await audio.setAudioModeAsync(TRIAL_MODE);
        if (hasLeft(live)) {
          leaveRecordingMode(audio);
          return;
        }
        step = "preparing the recorder";
        await recorder.prepareToRecordAsync();
        if (hasLeft(live)) {
          leaveRecordingMode(audio);
          return;
        }
        step = "starting the recording";
        live.hasStarted = false;
        live.isStopRequested = false;
        live.isFinished = false;
        live.lastReadingMs = 0;
        live.startedAtMs = Date.now();
        recorder.record({ forDuration: RECORDING_LIMIT_S });
        live.hasStarted = true;
        goTo("recording");
        startPoll();
      } catch (error) {
        note(step, error);
        if (hasLeft(live)) {
          leaveRecordingMode(audio);
        } else if (live.phase !== "recording") {
          goTo("idle");
        }
      }
    })();
  }, [askForMicrophone, audio, goTo, live, note, onStart, recorder, startPoll]);

  return { permission, latest, record };
}

/** The trial's recorder, its readout and the actions on it. */
export function useAudioTrial(audio: AudioLibrary): AudioTrial {
  const preset = useMemo<RecordingOptions>(
    () => ({
      ...audio.RecordingPresets.HIGH_QUALITY,
      fileName: CLIP_FILE_NAME,
    }),
    [audio],
  );
  const recorder = audio.useAudioRecorder(preset);
  const { tools, phase, failures, clearFailures } = useTrialTools(audio);
  const { playback, startPlayback, clearPlayback } = usePlayback(audio, tools);
  const { clip, setClip, stop } = useRecordingEnd(recorder, tools);

  const onStart = useCallback(() => {
    clearPlayback();
    setClip(null);
    clearFailures();
  }, [clearFailures, clearPlayback, setClip]);
  const { permission, latest, record } = useRecordingStart(
    audio,
    recorder,
    tools,
    onStart,
  );

  const { live, note } = tools;
  const play = useCallback(() => {
    if (live.phase !== "recorded" || clip?.uri == null) {
      return;
    }
    let sizeAtPlayBytes: number | null = null;
    try {
      sizeAtPlayBytes = recorder.getStatus().fileSize;
    } catch (error) {
      note("reading the clip's size before playing it", error);
    }
    startPlayback(clip.uri, sizeAtPlayBytes);
  }, [clip, live, note, recorder, startPlayback]);

  return {
    phase,
    preset,
    permission,
    latest,
    clip,
    playback,
    failures,
    record,
    stop,
    play,
  };
}
