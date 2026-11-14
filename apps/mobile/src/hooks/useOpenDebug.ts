/**
 * Opening the debug screen, for the reference screen.
 */

import { useRouter } from "expo-router";
import { useCallback } from "react";

/** Opens the debug screen. */
export function useOpenDebug(): () => void {
  const router = useRouter();
  return useCallback(() => {
    router.push("/debug");
  }, [router]);
}
