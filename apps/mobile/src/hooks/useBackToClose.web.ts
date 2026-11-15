/**
 * Closing what is open over the page by a key, in a browser: while the
 * calling part is mounted and its screen has focus, Escape calls `close`.
 *
 * It never uses React Native's back handler: the web library's writes an
 * error to the console each time a listener is added, and does nothing else.
 * The browser's own back is not caught: it leaves the page with the sheet
 * open. Escape closes the sheet even while a field in it has focus.
 *
 * Lifecycle: listens on the window from when the screen gains focus and when
 * `close` changes; stops when it loses focus and on unmount.
 */

import { useFocusEffect } from "expo-router";
import { useCallback } from "react";

/** The key that closes. */
const CLOSING_KEY = "Escape";

/** Calls `close` when Escape is pressed, while the caller is mounted and its screen has focus. */
export function useBackToClose(close: () => void): void {
  useFocusEffect(
    useCallback(() => {
      const onKey = (event: KeyboardEvent) => {
        if (event.key === CLOSING_KEY) {
          close();
        }
      };
      window.addEventListener("keydown", onKey);
      return () => {
        window.removeEventListener("keydown", onKey);
      };
    }, [close]),
  );
}
