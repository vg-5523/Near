/**
 * Calls back when the app returns to the front: on a phone, when it comes back
 * from the background or from an inactive state such as the app switcher; in
 * the web build, when its tab becomes visible again after being hidden.
 *
 * Nothing is called when the screen first mounts, only on a return. The
 * listener is removed when the screen that uses it goes away, and the newest
 * callback is always the one called.
 */

import { useEffect, useRef } from "react";
import { AppState } from "react-native";

/** Calls `onReturn` each time the app returns to the front, while the calling screen is mounted. */
export function useAppReturnedToFront(onReturn: () => void): void {
  const latest = useRef(onReturn);
  useEffect(() => {
    latest.current = onReturn;
  });

  useEffect(() => {
    let previous: string | null | undefined = AppState.currentState;
    const subscription = AppState.addEventListener("change", (next) => {
      const hasReturned = previous !== "active" && next === "active";
      previous = next;
      if (hasReturned) {
        latest.current();
      }
    });
    return () => {
      subscription.remove();
    };
  }, []);
}
