/**
 * A voice memo's sound in a browser: an audio element playing from the page's
 * memory. A browser that plays sound only in answer to a press may refuse the
 * first play, which comes once the audio has been fetched; the next press
 * finds it here and plays at once.
 */

import { log as rootLog } from "./log";
import type { VoiceSound } from "./voicePlayer";

const log = rootLog.child({ module: "voiceSound" });

const MS_PER_S = 1_000;

/** The audio phones record: AAC in an MP4 container. */
const AUDIO_TYPE = "audio/mp4";

/** Makes the sound of `audio`, base64; `null` when the browser cannot read it. */
export function openVoiceSound(
  _memoId: string,
  audio: string,
): Promise<VoiceSound | null> {
  let url: string;
  try {
    const bytes = Uint8Array.from(atob(audio), (char) => char.charCodeAt(0));
    url = URL.createObjectURL(new Blob([bytes], { type: AUDIO_TYPE }));
  } catch (error: unknown) {
    log.warn("voice memo could not be read", { error });
    return Promise.resolve(null);
  }
  const element = new Audio(url);

  function pause(): void {
    element.onended = null;
    element.onerror = null;
    element.pause();
  }

  function stop(): void {
    pause();
    element.currentTime = 0;
  }

  return Promise.resolve({
    play(onEnd) {
      pause();
      let isOver = false;
      const end = (isWell: boolean) => {
        if (!isOver) {
          isOver = true;
          stop();
          onEnd(isWell);
        }
      };
      element.onended = () => {
        end(true);
      };
      element.onerror = () => {
        end(false);
      };
      element.play().catch((error: unknown) => {
        // A play stopped before it began rejects too; its end is not told.
        if (element.onended !== null) {
          log.warn("voice memo could not be played", { error });
          end(false);
        }
      });
    },
    pause,
    stop,
    seek(positionMs) {
      element.currentTime = positionMs / MS_PER_S;
    },
    positionMs: () => element.currentTime * MS_PER_S,
    close() {
      stop();
      URL.revokeObjectURL(url);
    },
  });
}
