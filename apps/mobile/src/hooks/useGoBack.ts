/**
 * Going back from a screen: to the previous one, or to the first screen when
 * the screen was opened directly.
 */

import { useRouter } from "expo-router";
import { useCallback } from "react";

/** Goes back from the current screen. */
export function useGoBack(): () => void {
  const router = useRouter();
  return useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  }, [router]);
}
