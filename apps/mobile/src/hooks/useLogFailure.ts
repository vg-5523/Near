/**
 * Logs an error once, when the error boundary shows it.
 */

import { useEffect } from "react";
import { log as rootLog } from "../lib/log";

const log = rootLog.child({ module: "errorBoundary" });

/** Logs `error`, with its cause, each time a different error is shown. */
export function useLogFailure(error: Error): void {
  useEffect(() => {
    log.error("screen failed", { error });
  }, [error]);
}
