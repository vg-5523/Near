/**
 * Opening the development gallery, for the debug screen. The gallery's route
 * draws nothing in a built bundle, and the debug screen offers this only in a
 * development one.
 */

import { useRouter } from "expo-router";
import { useCallback } from "react";

/** Opens the gallery. */
export function useOpenGallery(): () => void {
  const router = useRouter();
  return useCallback(() => {
    router.push("/gallery");
  }, [router]);
}
