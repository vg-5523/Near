/**
 * Moving between the app's screens, for a screen that must not know the router.
 */

import { useRouter } from "expo-router";
import { useMemo } from "react";

/** The ways to move between screens. */
export interface ScreenLinks {
  readonly openDebug: () => void;
  readonly goBack: () => void;
}

/** The ways to move between screens from the current one. */
export function useScreenLinks(): ScreenLinks {
  const router = useRouter();
  return useMemo(
    () => ({
      openDebug: () => {
        router.push("/debug");
      },
      goBack: () => {
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace("/");
        }
      },
    }),
    [router],
  );
}
