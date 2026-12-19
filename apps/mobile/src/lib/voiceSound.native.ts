/**
 * A voice memo's sound on a phone: its audio in a file of the app's cache,
 * since the phone's player plays files, deleted when the sound is closed.
 * A player is made at the first play, and let go when it ends or is stopped;
 * one that is paused is kept, with its place.
 */

import {
  createAudioPlayer,
  setAudioModeAsync,
  type AudioPlayer,
} from "expo-audio";
import { log as rootLog } from "./log";
import { PLAYING_MODE } from "./playingMode";
import { deleteFile, writeCacheFile } from "./voiceFile";
import type { VoiceSound } from "./voicePlayer";

const log = rootLog.child({ module: "voiceSound" });

const MS_PER_S = 1_000;

/** How often the library says where the player is, and so how soon its end is known. */
const END_CHECK_MS = 250;

/** Makes the sound of `audio`, base64; `null` when the phone cannot keep it. */
export async function openVoiceSound(
  memoId: string,
  audio: string,
): Promise<VoiceSound | null> {
  let uri: string;
  try {
    uri = await writeCacheFile(`voice-${memoId}.m4a`, audio);
    await setAudioModeAsync(PLAYING_MODE);
  } catch (error: unknown) {
    log.warn("voice memo could not be kept to play", { error });
    return null;
  }
  let player: AudioPlayer | null = null;
  let tell: (isWell: boolean) => void = () => undefined;

  function stop(): void {
    const stopped = player;
    player = null;
    stopped?.remove();
  }

  function madePlayer(): AudioPlayer {
    const made = createAudioPlayer({ uri }, { updateInterval: END_CHECK_MS });
    made.addListener("playbackStatusUpdate", (status) => {
      if (player !== made) {
        return;
      }
      if (status.didJustFinish || status.error != null) {
        stop();
        tell(status.error == null);
      }
    });
    return made;
  }

  return {
    play(onEnd) {
      tell = onEnd;
      try {
        player ??= madePlayer();
        player.play();
      } catch (error: unknown) {
        log.warn("voice memo could not be played", { error });
        stop();
        onEnd(false);
      }
    },
    pause() {
      player?.pause();
    },
    stop,
    seek(positionMs) {
      // Without the tolerances an iPhone goes to whatever place is near and easy.
      player?.seekTo(positionMs / MS_PER_S, 0, 0).catch((error: unknown) => {
        log.warn("voice memo could not be jumped in", { error });
      });
    },
    positionMs: () => (player?.currentTime ?? 0) * MS_PER_S,
    close() {
      stop();
      deleteFile(uri);
    },
  };
}
