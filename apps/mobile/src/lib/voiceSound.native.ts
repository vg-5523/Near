/**
 * A voice memo's sound on a phone: its audio in a file of the app's cache,
 * since the phone's player plays files, deleted when the sound is closed.
 * Each play is a player of its own, let go when it ends or is stopped.
 */

import {
  createAudioPlayer,
  setAudioModeAsync,
  type AudioPlayer,
} from "expo-audio";
import { log as rootLog } from "./log";
import { deleteFile, writeCacheFile } from "./voiceFile";
import type { VoiceSound } from "./voicePlayer";

const log = rootLog.child({ module: "voiceSound" });

/** Makes the sound of `audio`, base64; `null` when the phone cannot keep it. */
export async function openVoiceSound(
  memoId: string,
  audio: string,
): Promise<VoiceSound | null> {
  let uri: string;
  try {
    uri = await writeCacheFile(`voice-${memoId}.m4a`, audio);
    await setAudioModeAsync({
      allowsRecording: false,
      playsInSilentMode: true,
      interruptionMode: "mixWithOthers",
      shouldPlayInBackground: false,
      shouldRouteThroughEarpiece: false,
    });
  } catch (error: unknown) {
    log.warn("voice memo could not be kept to play", { error });
    return null;
  }
  let player: AudioPlayer | null = null;

  function stop(): void {
    const stopped = player;
    player = null;
    stopped?.remove();
  }

  return {
    play(onEnd) {
      stop();
      try {
        const playing = createAudioPlayer({ uri });
        player = playing;
        playing.addListener("playbackStatusUpdate", (status) => {
          if (player !== playing) {
            return;
          }
          if (status.didJustFinish || status.error != null) {
            stop();
            onEnd(status.error == null);
          }
        });
        playing.play();
      } catch (error: unknown) {
        log.warn("voice memo could not be played", { error });
        stop();
        onEnd(false);
      }
    },
    stop,
    close() {
      stop();
      deleteFile(uri);
    },
  };
}
