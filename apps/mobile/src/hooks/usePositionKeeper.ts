/**
 * Keeps the user's position reported while the chat screen is open, by
 * wiring `positionKeeper.ts`'s triggers to the app: the screen's mount, the
 * connection's state, the app's return to the front, and a timer.
 *
 * Lifecycle: the keeper is opened when the screen mounts, or once it is no
 * longer held, and closed when the screen unmounts, after which no reply is
 * applied and no status is set. While it is held there is no keeper: nothing
 * is reported, nothing is asked of the phone, and the status stays as it
 * began.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { REPORT_INTERVAL_MS } from "@proximity/shared/protocol";
import { log as rootLog } from "../lib/log";
import {
  createPositionKeeper,
  type PositionKeeper,
  type ReportStatus,
} from "../lib/positionKeeper";
import { useAppServices } from "./appServices";
import { useAppReturnedToFront } from "./useAppReturnedToFront";
import type { RoomStateReplies } from "./useRoomState";

const log = rootLog.child({ module: "positionKeeper" });

/** How the last report went, and the press that asks again. */
export interface PositionReports {
  readonly status: ReportStatus;
  /** Runs one report that may ask for the permission, unless one is on its way. */
  readonly askAgain: () => void;
  /** Whether a report the person started by `askAgain` is on its way. */
  readonly isAskingAgain: boolean;
}

/**
 * Reports the position as rule 1 says, and returns its status and retry
 * action. While `isHeld` the keeper is not opened; it opens, and its first
 * report may ask for permission, when `isHeld` turns false.
 */
export function usePositionKeeper(
  replies: RoomStateReplies,
  isHeld: boolean,
): PositionReports {
  const { client, positions } = useAppServices();
  const [status, setStatus] = useState<ReportStatus>(
    client === null ? { kind: "notConfigured" } : { kind: "starting" },
  );
  const keeper = useRef<PositionKeeper | null>(null);
  const [isAskingAgain, setIsAskingAgain] = useState(false);

  useEffect(() => {
    if (isHeld) {
      return;
    }
    const opened = createPositionKeeper({
      chooseAsking: () => positions.choose(),
      chooseWithoutAsking: () => positions.chooseWithoutAsking(),
      send: (position) =>
        client === null
          ? Promise.resolve({ isDelivered: false })
          : client.request("position:report", { position }),
      connectionState: () => (client === null ? null : client.snapshot().state),
      requestSent: replies.requestSent,
      replied: replies.replied,
      every: (intervalMs, task) => {
        const timer = setInterval(task, intervalMs);
        return () => {
          clearInterval(timer);
        };
      },
      intervalMs: REPORT_INTERVAL_MS,
      onStatus: (next) => {
        if (next.kind === "refused") {
          log.warn("position report refused", { code: next.code });
        }
        setStatus(next);
        setIsAskingAgain(false);
      },
      onFailure: (error) => {
        log.error("position report failed", { error });
      },
    });
    keeper.current = opened;
    const stopListening =
      client === null
        ? () => undefined
        : client.subscribe(() => {
            opened.connectionChanged();
          });
    opened.open();
    return () => {
      stopListening();
      opened.close();
      keeper.current = null;
    };
  }, [client, positions, replies, isHeld]);

  useAppReturnedToFront(() => {
    keeper.current?.returnedToFront();
  });

  const askAgain = useCallback(() => {
    if (keeper.current?.askAgain() === true) {
      setIsAskingAgain(true);
    }
  }, []);

  return { status, askAgain, isAskingAgain };
}
