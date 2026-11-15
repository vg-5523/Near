/**
 * Turns what `useFonts` answered into the font's status, and logs a failure
 * once, as a warning: the app carries on in the system face.
 */

import { useEffect } from "react";
import { log as rootLog } from "../lib/log";
import type { FontStatus } from "../theme/theme";

const log = rootLog.child({ module: "fonts" });

/** The status of a font load that answered `isLoaded` and `error`; a failure is logged once. */
export function useFontLoadStatus(
  family: string,
  isLoaded: boolean,
  error: Error | null,
): FontStatus {
  useEffect(() => {
    if (error !== null) {
      log.warn("font failed to load, text stays in the system face", {
        family,
        error,
      });
    }
  }, [family, error]);
  if (error !== null) {
    return "failed";
  }
  return isLoaded ? "loaded" : "loading";
}
