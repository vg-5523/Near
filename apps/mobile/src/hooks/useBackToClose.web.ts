/**
 * Closing what is open over the page by a key, in a browser: while the
 * calling part is mounted, Escape calls `close`.
 *
 * It never uses React Native's back handler: the web library's writes an
 * error to the console each time a listener is added, and does nothing else.
 *
 * Lifecycle: listens on the window from mount and when `close` changes, and
 * stops on unmount.
 */

import { useEffect } from "react";

/** The key that closes. */
const CLOSING_KEY = "Escape";

/** Calls `close` when Escape is pressed, while the caller is mounted. */
export function useBackToClose(close: () => void): void {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === CLOSING_KEY) {
        close();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, [close]);
}
