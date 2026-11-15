/**
 * Opening the recording trial, for the debug screen (DIAG(audio-trial)).
 */

import { useRouter } from "expo-router";
import { useCallback } from "react";

/** Opens the recording trial, which draws only in a development bundle. */
export function useOpenAudioTrial(): () => void {
  const router = useRouter();
  return useCallback(() => {
    router.push("/audio-trial");
  }, [router]);
}
