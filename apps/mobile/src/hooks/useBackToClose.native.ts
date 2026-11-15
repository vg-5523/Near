/**
 * Closing what is open over the page by the phone's own back: while the
 * calling part is mounted, Android's back key and back gesture call `close`
 * and go no further, so they never leave the screen.
 *
 * The listener is the newest, so it is asked before the router's own: React
 * Native asks the last one added first, and stops at the first that answers
 * `true`. An iPhone has no back key, and nothing calls it there.
 *
 * Lifecycle: added on mount and when `close` changes, removed on unmount.
 */

import { useEffect } from "react";
import { BackHandler } from "react-native";

/** Calls `close` on the phone's back, instead of leaving the screen, while the caller is mounted. */
export function useBackToClose(close: () => void): void {
  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        close();
        return true;
      },
    );
    return () => {
      subscription.remove();
    };
  }, [close]);
}
