/**
 * The recording trial's screen on a phone: Record, Stop and Play back, and a
 * readout of what each step answered, in a developer's words
 * (DIAG(audio-trial)).
 *
 * Its words stay in this file, since only a development bundle draws it. The
 * audio library is loaded by a `require` inside a `__DEV__` test and a guard,
 * so a built bundle holds none of it and a native module missing from Expo Go
 * is shown with its exact text instead of failing the screen.
 */

import type { PermissionResponse, RecordingOptions } from "expo-audio";
import { useState } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { AppButton } from "../components/AppButton";
import { AppText } from "../components/AppText";
import { ScreenFrame } from "../components/ScreenFrame";
import { useGoBack } from "../hooks/useGoBack";
import { space } from "../theme/tokens";
import {
  bytesPerSecond,
  bytesPerSecondAt,
  extensionOf,
  failureText,
} from "./audioTrialReadout";
import {
  RECORDING_LIMIT_S,
  useAudioTrial,
  type AudioLibrary,
  type AudioTrial,
  type ClipReadout,
  type PlaybackReadout,
  type TrialPhase,
} from "./useAudioTrial";

const TITLE = "Recording trial";

/** The audio library, or the exact text of the failure to load it. */
type AudioLoad =
  | { readonly kind: "loaded"; readonly audio: AudioLibrary }
  | { readonly kind: "failed"; readonly text: string };

/**
 * Loads the audio library in a development bundle only: a built bundle drops
 * the `__DEV__` branch, so this screen alone never puts the library in it.
 */
function loadAudio(): AudioLoad {
  if (__DEV__) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports -- inside the __DEV__ test a built bundle drops this require, and Expo Go may lack the library's native module, which a static import would throw on before this screen could show the failure
      const audio = require<AudioLibrary>("expo-audio");
      return { kind: "loaded", audio };
    } catch (error) {
      return { kind: "failed", text: failureText(error) };
    }
  }
  return { kind: "failed", text: "not loaded outside a development bundle" };
}

const PHASE_WORDS: Readonly<Record<TrialPhase, string>> = {
  idle: "Not recording",
  asking: "Asking for the microphone…",
  preparing: "Preparing the recorder…",
  recording: "Recording",
  stopping: "Stopping…",
  recorded: "Recorded; waiting",
};

function yesNo(value: boolean): string {
  return value ? "yes" : "no";
}

function seconds(ms: number): string {
  return `${(ms / 1000).toFixed(1)} s`;
}

function bytes(count: number | null): string {
  return count === null ? "unknown" : `${String(count)} bytes`;
}

function permissionWords(answer: PermissionResponse): string {
  return [
    `status ${answer.status}`,
    `granted ${yesNo(answer.granted)}`,
    `can ask again ${yesNo(answer.canAskAgain)}`,
    `expires ${String(answer.expires)}`,
  ].join(", ");
}

function requestWords(trial: AudioTrial): string {
  const { check, request } = trial.permission;
  if (request !== null) {
    return permissionWords(request);
  }
  if (check === null) {
    return "not yet";
  }
  if (check.granted) {
    return "not asked: already allowed";
  }
  if (!check.canAskAgain) {
    return "not asked: the phone will not ask again; allow the microphone for Expo Go in the phone's settings";
  }
  return trial.phase === "asking" ? "asking now…" : "no answer; see Errors";
}

function askedForWords(preset: RecordingOptions): string {
  const common = [
    `${String(preset.sampleRate)} Hz`,
    `${String(preset.numberOfChannels)} channels`,
    `${String(preset.bitRate)} bit/s`,
  ];
  if (Platform.OS === "ios") {
    return [
      "HIGH_QUALITY preset",
      `iOS format "${String(preset.ios.outputFormat)}"`,
      `quality ${String(preset.ios.audioQuality)}`,
      `extension ${preset.ios.extension ?? preset.extension}`,
      ...common,
    ].join(", ");
  }
  return [
    "HIGH_QUALITY preset",
    `Android container ${preset.android.outputFormat}`,
    `encoder ${preset.android.audioEncoder}`,
    `extension ${preset.android.extension ?? preset.extension}`,
    ...common,
  ].join(", ");
}

function endWords(clip: ClipReadout): string {
  const cause =
    clip.cause === "stopPressed"
      ? "Stop was pressed"
      : clip.cause === "byItself"
        ? `by itself (the limit, when its time recording is about ${String(RECORDING_LIMIT_S)} s)`
        : `recorder error: ${clip.recorderError ?? "no text"}`;
  const seenBy =
    clip.seenBy === "event"
      ? "the recorder reported it"
      : "the recorder did not report it within the wait, so it was read anyway";
  return `${cause}; ${seenBy}`;
}

function rateWords(rate: number | null): string {
  return rate === null ? "unknown" : `${String(rate)} bytes per second`;
}

/**
 * The clip's size per second three ways: by the recorder's clock, by the
 * length the player reads, and at the rate the preset asks for. Near the
 * preset's rate by the player's length but far below it by the clock, the file
 * holds less sound than the time recorded; near it by the clock but far above
 * it by the player's length, the player misreads the length.
 */
function RateRows({
  clip,
  playback,
  preset,
}: {
  clip: ClipReadout;
  playback: PlaybackReadout | null;
  preset: RecordingOptions;
}) {
  const playerMs =
    playback?.durationS == null ? null : playback.durationS * 1000;
  return (
    <>
      <Row
        label="Bytes per second by the recorder's clock"
        value={rateWords(bytesPerSecond(clip.sizeBytes, clip.lastReadingMs))}
      />
      <Row
        label="Bytes per second by the player's length"
        value={
          playerMs === null
            ? "play it back first"
            : rateWords(bytesPerSecond(clip.sizeBytes, playerMs))
        }
      />
      <Row
        label="Bytes per second the preset asks for"
        value={`${rateWords(bytesPerSecondAt(preset.bitRate))} (${String(preset.bitRate)} bit/s)`}
      />
      <AppText variant="caption">
        Near the preset's rate by the player's length but far below it by the
        clock: the file holds less sound than the time recorded. Near it by the
        clock but far above it by the player's length: the player misreads the
        length.
      </AppText>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <AppText variant="caption">{label}</AppText>
      <AppText isSelectable>{value}</AppText>
    </View>
  );
}

function RecordingRows({ trial }: { trial: AudioTrial }) {
  const { latest } = trial;
  return (
    <>
      <AppText variant="title">Recording</AppText>
      <Row label="State" value={PHASE_WORDS[trial.phase]} />
      <Row
        label="Recorder's last reading while recording"
        value={
          latest === null
            ? "none yet"
            : `time recording ${seconds(latest.durationMillis)} (the recorder's clock), file so far ${bytes(latest.fileSize)}`
        }
      />
      <Row
        label="Limit"
        value={`${String(RECORDING_LIMIT_S)} s; the recorder stops by itself there`}
      />
      <Row label="Asked for" value={askedForWords(trial.preset)} />
    </>
  );
}

function ClipRows({ trial }: { trial: AudioTrial }) {
  const { clip } = trial;
  if (clip === null) {
    return (
      <>
        <AppText variant="title">Clip</AppText>
        <Row label="Clip" value="none yet" />
      </>
    );
  }
  return (
    <>
      <AppText variant="title">Clip</AppText>
      <Row label="Ended" value={endWords(clip)} />
      <Row label="File" value={clip.uri ?? "no address given"} />
      <Row
        label="Format, by the file's extension"
        value={
          clip.uri === null ? "unknown" : (extensionOf(clip.uri) ?? "none")
        }
      />
      <Row label="Size" value={bytes(clip.sizeBytes)} />
      <Row
        label="Time recording (the recorder's clock)"
        value={`${seconds(clip.lastReadingMs)} at its last reading; ${seconds(clip.wallMs)} from start to end by this screen's clock`}
      />
      <RateRows clip={clip} playback={trial.playback} preset={trial.preset} />
    </>
  );
}

function PlaybackRows({ playback }: { playback: PlaybackReadout | null }) {
  if (playback === null) {
    return (
      <>
        <AppText variant="title">Playback</AppText>
        <Row label="Playback" value="not tried yet" />
      </>
    );
  }
  return (
    <>
      <AppText variant="title">Playback</AppText>
      <Row label="Started" value={yesNo(playback.hasStarted)} />
      <Row label="Playing now" value={yesNo(playback.isPlaying)} />
      <Row label="Finished" value={yesNo(playback.hasFinished)} />
      <Row
        label="Length as the player reads it"
        value={
          playback.durationS === null
            ? "not loaded yet"
            : seconds(playback.durationS * 1000)
        }
      />
      <Row
        label="Size read again at Play back"
        value={bytes(playback.sizeAtPlayBytes)}
      />
      <Row label="Player error" value={playback.error ?? "none"} />
    </>
  );
}

function Trial({ audio }: { audio: AudioLibrary }) {
  const trial = useAudioTrial(audio);
  const { phase, permission, failures } = trial;
  return (
    <>
      <AppButton
        label="Record"
        onPress={trial.record}
        isDisabled={phase !== "idle" && phase !== "recorded"}
        testID="audio-trial-record"
      />
      <AppButton
        label="Stop"
        onPress={trial.stop}
        isDisabled={phase !== "recording"}
        testID="audio-trial-stop"
      />
      <AppButton
        label="Play back"
        onPress={trial.play}
        isDisabled={phase !== "recorded" || trial.clip?.uri == null}
        testID="audio-trial-play"
      />

      <AppText variant="title">Microphone</AppText>
      <Row
        label="Permission check"
        value={
          permission.check === null
            ? "not yet"
            : permissionWords(permission.check)
        }
      />
      <Row label="Permission request" value={requestWords(trial)} />

      <RecordingRows trial={trial} />
      <ClipRows trial={trial} />
      <PlaybackRows playback={trial.playback} />

      <AppText variant="title">Errors</AppText>
      {failures.length === 0 ? (
        <Row label="Errors" value="none" />
      ) : (
        failures.map((failure, index) => (
          <Row
            key={`${String(index)}-${failure.step}`}
            label={failure.step}
            value={failure.text}
          />
        ))
      )}
    </>
  );
}

/** The recording trial's screen. */
export function AudioTrialScreen() {
  const [load] = useState(loadAudio);
  const goBack = useGoBack();
  return (
    <ScreenFrame title={TITLE}>
      <AppButton label="Back" onPress={goBack} />
      <AppText variant="caption">
        {`For development only. Records one clip on this phone, at most ${String(RECORDING_LIMIT_S)} seconds, and plays it back here. Nothing is sent: the clip is written to Expo Go's cache folder, and the next recording replaces it.`}
      </AppText>
      <Row
        label="Platform"
        value={`${Platform.OS} ${String(Platform.Version)}`}
      />
      <Row
        label="Audio library"
        value={
          load.kind === "loaded"
            ? "expo-audio loaded"
            : `expo-audio did not load: ${load.text}`
        }
      />
      {load.kind === "loaded" ? <Trial audio={load.audio} /> : null}
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  row: { gap: space.xs },
});
