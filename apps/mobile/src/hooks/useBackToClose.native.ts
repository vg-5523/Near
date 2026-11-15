/**
 * Closing what is open over the page by the phone's own back: while the
 * calling part is mounted and its screen has focus, Android's back key and
 * back gesture call `close` and go no further, so they never leave the
 * screen.
 *
 * The listener is the newest, so it is asked before the router's own: React
 * Native asks the last one added first, and stops at the first that answers
 * `true`. It is added only while the screen has focus, so a sheet left open
 * on a screen another route covers never takes the back meant for that
 * route. An iPhone has no back key, and nothing calls it there.
 *
 * Lifecycle: added when the screen gains focus and when `close` changes;
 * removed when it loses focus and on unmount.
 */

import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { BackHandler } from "react-native";

/** Calls `close` on the phone's back, instead of leaving the screen, while the caller is mounted and its screen has focus. */
export function useBackToClose(close: () => void): void {
  useFocusEffect(
    useCallback(() => {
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
    }, [close]),
  );
}
