/**
 * Reports the position to the server on demand, and keeps the outcome of the
 * last report for the screen.
 *
 * A report asked for while another is in flight is ignored, so the outcome
 * shown is always that of the newest report. Nothing is set after the screen
 * unmounts.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import type { RequestReply } from "@proximity/shared/protocol";
import { log as rootLog } from "../lib/log";
import { useAppServices } from "./appServices";

const log = rootLog.child({ module: "positionReport" });

/** The outcome of the last report. */
export type ReportOutcome =
  | { readonly kind: "idle" }
  | { readonly kind: "reporting" }
  | {
      readonly kind: "replied";
      readonly reply: RequestReply<"position:report">;
    }
  | { readonly kind: "notDelivered" }
  | { readonly kind: "permissionRefused" }
  | { readonly kind: "unavailable" }
  | { readonly kind: "notConfigured" };

/** The last report's outcome, and the way to start a new one. */
export function usePositionReport(): {
  readonly outcome: ReportOutcome;
  readonly report: () => void;
} {
  const { client, positions } = useAppServices();
  const [outcome, setOutcome] = useState<ReportOutcome>({ kind: "idle" });
  const isMounted = useRef(true);
  const isReporting = useRef(false);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const report = useCallback(() => {
    if (isReporting.current) {
      return;
    }
    if (client === null) {
      setOutcome({ kind: "notConfigured" });
      return;
    }
    isReporting.current = true;
    setOutcome({ kind: "reporting" });

    async function run(): Promise<ReportOutcome> {
      const choice = await positions.choose();
      if (choice.kind !== "position") {
        return choice;
      }
      const sent = await client?.request("position:report", {
        position: choice.position,
      });
      if (sent === undefined || !sent.isDelivered) {
        return { kind: "notDelivered" };
      }
      return { kind: "replied", reply: sent.reply };
    }

    void run()
      .catch((error: unknown): ReportOutcome => {
        log.error("position report failed", { error });
        return { kind: "unavailable" };
      })
      .then((next) => {
        isReporting.current = false;
        if (isMounted.current) {
          setOutcome(next);
        }
      });
  }, [client, positions]);

  return { outcome, report };
}
