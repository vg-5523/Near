/**
 * The web build's side of `useVoiceDevice.native.ts`: a browser records
 * nothing, since what many browsers record an iPhone may not play. It plays
 * what phones send.
 */

import type { VoiceDevice } from "../lib/voiceRecorder";

/** No recorder. */
export function useVoiceDevice(): VoiceDevice | null {
  return null;
}
