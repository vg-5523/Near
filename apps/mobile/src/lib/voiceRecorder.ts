/**
 * Recording a voice memo and sending it (`docs/specs/009-voice-memos.md`,
 * rules 1 to 3, 7, 10, 12 and 13), with the phone's own recorder behind
 * `VoiceDevice` and the connection behind `send`.
 *
 * One recording at a time goes through `starting` (the microphone asked for,
 * the recorder made ready), `recording`, `waiting` (stopped, for the member to
 * send or discard) and `sending`. It stops by itself at the longest length
 * and when the app is put away, and then waits: nothing is ever sent but by
 * the member's press. A change of room, to none or by a merge included,
 * discards it and says so; while it is being sent the server decides, which
 * refuses it in a room its sender has left.
 *
 * A recording that could not be sent and could be a moment later (no
 * connection, the limit, a full server) waits again; one whose delivery got
 * no answer is discarded, since sending it again could send it twice.
 *
 * A phone that asks for the microphone puts the app behind its question, so
 * `putAway` counts only once that question is answered.
 *
 * Owns: where the recording stands, and the last thing the member is to be
 * told of it, as a code.
 * Invariants: after each wait it checks that the recording it waited for is
 * still the one held; a recording left behind is discarded on the device.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import type { VoiceState } from "@proximity/shared/protocol";
import { log as rootLog } from "./log";
import type { VoiceClip, VoiceRefusal, VoiceSendResult } from "./voice";
import { barsOf } from "./voiceLevels";

const log = rootLog.child({ module: "voiceRecorder" });

/** The phone's recorder. One recording at a time; no call rejects. */
export interface VoiceDevice {
  /** Whether the microphone may be used, asking the person when the phone may still ask. */
  readonly allow: () => Promise<boolean>;
  /** Starts recording for at most `maxMs`. Resolves to whether it did; `onEnd` is told once if it then ends by itself, and whether it ended well. */
  readonly begin: (
    maxMs: number,
    onEnd: (isWell: boolean) => void,
  ) => Promise<boolean>;
  /** How loud the latest recording has been so far (`voiceLevels.ts`), oldest first; another array whenever there is more, and kept after it ends. */
  readonly levels: () => readonly number[];
  /** Stops recording if it has not stopped, and reads the audio as base64, leaving no file. `null` when there is nothing to read. */
  readonly finish: () => Promise<string | null>;
  /** Stops recording, and leaves no file. */
  readonly discard: () => Promise<void>;
}

/** Where a recording stands. */
export type RecorderPhase =
  | { readonly phase: "idle" }
  | { readonly phase: "starting" }
  | {
      readonly phase: "recording";
      /** By the phone's clock. */
      readonly startedAtMs: number;
      readonly maxMs: number;
    }
  | {
      readonly phase: "waiting";
      readonly durationMs: number;
      readonly bars: readonly number[];
      /** Whether it stopped at the longest length, which the member is told. */
      readonly isAtMax: boolean;
    }
  | {
      readonly phase: "sending";
      readonly durationMs: number;
      readonly bars: readonly number[];
    };

/** What the member is to be told about voice memos. */
export type VoiceNotice =
  | {
      readonly code: "limit";
      readonly sendLimit: number;
      /** When they may send again, by the server's clock; `null` when not known. */
      readonly nextAtMs: number | null;
    }
  | {
      readonly code:
        | "roomChanged"
        | "noMicrophone"
        | "recordFailed"
        | "notSent"
        | "maybeSent"
        | "serverFull"
        | "notTaken"
        | "playFailed";
    };

/** The recorder's whole state; the same object until something changes. */
export interface RecorderSnapshot {
  readonly recording: RecorderPhase;
  readonly notice: VoiceNotice | null;
}

/** What the recorder is made from. */
export interface RecorderParts {
  readonly device: VoiceDevice;
  readonly send: (roomId: string, clip: VoiceClip) => Promise<VoiceSendResult>;
  /** The phone's clock. */
  readonly nowMs: () => number;
  /** The server's clock. */
  readonly serverNowMs: () => number;
  /** What the member may do in the room held now; `null` before the server has said. */
  readonly voiceState: () => VoiceState | null;
}

/** Records voice memos for one screen. */
export interface VoiceRecorder {
  readonly snapshot: () => RecorderSnapshot;
  /** Calls `listener` whenever the snapshot changes. Returns the way to stop. */
  readonly subscribe: (listener: () => void) => () => void;
  /** Starts recording for the room held, or says why it cannot. Does nothing while there is a recording. */
  readonly start: () => void;
  /** Sends the recording, stopping it first when it is still going. */
  readonly send: () => void;
  /** Discards the recording, unless it is being sent. */
  readonly discard: () => void;
  /** Notes the room the member is in now. */
  readonly roomHeld: (roomId: string | null) => void;
  /** Notes that the app was put away. */
  readonly putAway: () => void;
  /** Takes the notice away. */
  readonly dismiss: () => void;
  /** Discards whatever is being recorded; the recorder is not used after it. */
  readonly close: () => void;
}

/** What becomes of a recording: whether it waits again, and what the member is told. */
interface AfterSend {
  readonly isKept: boolean;
  readonly notice: VoiceNotice | null;
}

/** What a refusal means for the recording. */
function afterRefusal(code: VoiceRefusal, state: VoiceState | null): AfterSend {
  switch (code) {
    case "TOO_MANY":
      return {
        isKept: true,
        notice: {
          code: "limit",
          sendLimit: state?.sendLimit ?? 0,
          nextAtMs: state?.nextAtMs ?? null,
        },
      };
    case "SERVER_FULL":
      return { isKept: true, notice: { code: "serverFull" } };
    case "NO_UPLOAD":
    case "INCOMPLETE":
    case "INTERNAL":
      return { isKept: true, notice: { code: "notSent" } };
    case "WRONG_ROOM":
      return { isKept: false, notice: { code: "roomChanged" } };
    case "OFF":
    case "TOO_LONG":
    case "TOO_BIG":
    case "BAD_PIECE":
    case "INVALID_PAYLOAD":
    case "UNKNOWN_REQUEST":
      return { isKept: false, notice: { code: "notTaken" } };
  }
}

/** What the end of sending means for the recording. */
function afterSend(
  result: VoiceSendResult,
  state: VoiceState | null,
): AfterSend {
  switch (result.kind) {
    case "sent":
      return { isKept: false, notice: null };
    case "unknown":
      return { isKept: false, notice: { code: "maybeSent" } };
    case "notSent":
      return { isKept: true, notice: { code: "notSent" } };
    case "refused":
      return afterRefusal(result.code, state);
  }
}

const IDLE: RecorderPhase = { phase: "idle" };

class Recorder {
  readonly #parts: RecorderParts;
  readonly #listeners = new Set<() => void>();
  #snapshot: RecorderSnapshot = { recording: IDLE, notice: null };
  /** Counts the recordings, so that an answer for one left behind is known. */
  #run = 0;
  #roomId: string | null = null;
  /** Whether the microphone's question has been answered for this recording. */
  #isAnswered = false;
  #wasPutAway = false;
  /** The audio of the recording that waits. */
  #audio: Promise<string | null> = Promise.resolve(null);
  /** Ends with the last thing asked of the recorder. */
  #turn: Promise<unknown> = Promise.resolve();

  constructor(parts: RecorderParts) {
    this.#parts = parts;
  }

  get snapshot(): RecorderSnapshot {
    return this.#snapshot;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => {
      this.#listeners.delete(listener);
    };
  }

  start(): void {
    const state = this.#parts.voiceState();
    if (
      this.#snapshot.recording.phase !== "idle" ||
      this.#roomId === null ||
      state?.isOn !== true
    ) {
      return;
    }
    const { nextAtMs, sendLimit } = state;
    if (nextAtMs !== null && this.#parts.serverNowMs() < nextAtMs) {
      this.#set(IDLE, { code: "limit", sendLimit, nextAtMs });
      return;
    }
    void this.#begin(state);
  }

  send(): void {
    this.#wait(false);
    void this.#sendWaiting();
  }

  discard(): void {
    if (this.#isLeavable()) {
      this.#leave(null);
    }
  }

  roomHeld(roomId: string | null): void {
    if (roomId === this.#roomId) {
      return;
    }
    this.#roomId = roomId;
    if (this.#isLeavable()) {
      this.#leave({ code: "roomChanged" });
    }
  }

  putAway(): void {
    this.#wasPutAway = this.#isAnswered;
    this.#wait(false);
  }

  dismiss(): void {
    this.#set(this.#snapshot.recording, null);
  }

  close(): void {
    this.#listeners.clear();
    if (this.#snapshot.recording.phase !== "idle") {
      this.#leave(null);
    }
  }

  /**
   * Asks the device for `step` once it has done everything asked before. The
   * phone has one recorder, so a recording discarded as it starts is over
   * before the next begins, and discarding it cannot stop the next.
   */
  #inTurn<T>(step: () => Promise<T>): Promise<T> {
    const done = this.#turn.then(step, step);
    this.#turn = done;
    return done;
  }

  #set(recording: RecorderPhase, notice: VoiceNotice | null): void {
    this.#snapshot = { recording, notice };
    for (const listener of [...this.#listeners]) {
      listener();
    }
  }

  /** Whether there is a recording that is not being sent. */
  #isLeavable(): boolean {
    const { phase } = this.#snapshot.recording;
    return phase !== "idle" && phase !== "sending";
  }

  /** Leaves the recording behind, and says `notice`. */
  #leave(notice: VoiceNotice | null): void {
    this.#run += 1;
    void this.#inTurn(() => this.#parts.device.discard());
    this.#set(IDLE, notice);
  }

  /** Stops a recording still going, for the member to send or discard. */
  #wait(isAtMax: boolean): void {
    const { recording } = this.#snapshot;
    if (recording.phase !== "recording") {
      return;
    }
    const mine = this.#run;
    const audio = this.#inTurn(() => this.#parts.device.finish());
    this.#audio = audio;
    const lastedMs = Math.max(1, this.#parts.nowMs() - recording.startedAtMs);
    this.#set(
      {
        phase: "waiting",
        durationMs: Math.min(lastedMs, recording.maxMs),
        bars: barsOf(this.#parts.device.levels()),
        isAtMax,
      },
      null,
    );
    void audio.then((read) => {
      if (read === null && mine === this.#run) {
        this.#leave({ code: "recordFailed" });
      }
    });
  }

  /** Makes ready for a new recording, and returns its number. */
  #newRun(): number {
    this.#run += 1;
    this.#isAnswered = false;
    this.#wasPutAway = false;
    this.#set({ phase: "starting" }, null);
    return this.#run;
  }

  async #begin({ maxDurationMs: maxMs }: VoiceState): Promise<void> {
    const { device, nowMs } = this.#parts;
    const mine = this.#newRun();
    const isAllowed = await device.allow();
    if (mine !== this.#run) {
      return;
    }
    this.#isAnswered = true;
    if (!isAllowed) {
      this.#leave({ code: "noMicrophone" });
      return;
    }
    const onEnd = (isWell: boolean) => {
      if (mine !== this.#run) {
        return;
      }
      if (isWell) {
        this.#wait(true);
      } else {
        this.#leave({ code: "recordFailed" });
      }
    };
    const hasBegun = await this.#inTurn(() =>
      mine === this.#run ? device.begin(maxMs, onEnd) : Promise.resolve(false),
    );
    if (mine !== this.#run) {
      return;
    }
    if (!hasBegun) {
      this.#leave({ code: "recordFailed" });
      return;
    }
    this.#set({ phase: "recording", startedAtMs: nowMs(), maxMs }, null);
    if (this.#wasPutAway) {
      this.#wait(false);
    }
  }

  async #sendWaiting(): Promise<void> {
    const { recording } = this.#snapshot;
    const sentRoomId = this.#roomId;
    if (recording.phase !== "waiting" || sentRoomId === null) {
      return;
    }
    const mine = this.#run;
    const { durationMs, bars } = recording;
    this.#set({ phase: "sending", durationMs, bars }, null);
    const audio = await this.#audio;
    if (audio === null || mine !== this.#run) {
      return;
    }
    const result = await this.#parts.send(sentRoomId, {
      audio,
      durationMs,
      bars,
    });
    if (mine !== this.#run) {
      return;
    }
    log.debug("voice memo sent", {
      kind: result.kind,
      code: result.kind === "refused" ? result.code : null,
    });
    const { isKept, notice } = afterSend(result, this.#parts.voiceState());
    if (isKept && this.#roomId !== sentRoomId) {
      this.#leave({ code: "roomChanged" });
    } else if (isKept) {
      this.#set({ ...recording, isAtMax: false }, notice);
    } else {
      this.#leave(notice);
    }
  }
}

/** A recorder for one screen. */
export function createVoiceRecorder(parts: RecorderParts): VoiceRecorder {
  const recorder = new Recorder(parts);
  return {
    snapshot: () => recorder.snapshot,
    subscribe: (listener) => recorder.subscribe(listener),
    start: () => {
      recorder.start();
    },
    send: () => {
      recorder.send();
    },
    discard: () => {
      recorder.discard();
    },
    roomHeld: (roomId) => {
      recorder.roomHeld(roomId);
    },
    putAway: () => {
      recorder.putAway();
    },
    dismiss: () => {
      recorder.dismiss();
    },
    close: () => {
      recorder.close();
    },
  };
}
