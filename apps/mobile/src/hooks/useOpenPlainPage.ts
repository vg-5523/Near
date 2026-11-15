/**
 * Opening the plain chat screen, kept as a fallback beside the room page, for
 * the debug screen.
 */

import { useRouter } from "expo-router";
import { useCallback } from "react";

/** Opens the plain chat screen. */
export function useOpenPlainPage(): () => void {
  const router = useRouter();
  return useCallback(() => {
    router.push("/plain");
  }, [router]);
}
