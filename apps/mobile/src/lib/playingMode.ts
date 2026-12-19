/**
 * The phone's audio mode while nothing records: a voice memo is heard with the
 * ringer off, from the loudspeaker, and beside whatever else is playing.
 */

import type { AudioMode } from "expo-audio";

export const PLAYING_MODE: AudioMode = {
  allowsRecording: false,
  playsInSilentMode: true,
  interruptionMode: "mixWithOthers",
  shouldPlayInBackground: false,
  shouldRouteThroughEarpiece: false,
};
