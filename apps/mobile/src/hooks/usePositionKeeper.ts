/**
 * Keeps the user's position reported while the chat screen is open
 * (`docs/specs/002-core-loop.md`, rules 1 to 3): when it opens, when the app
 * returns to the front, when the connection comes back, and every
 * `REPORT_INTERVAL` after that.
 *
 * Only the report on open may ask for the location permission; every other
 * report reads the position without asking, so no prompt ever appears unasked.
 * An app with no position sends no report. A report asked for while another is
 * in flight is skipped. Each reply goes to the room state through `replies`,
 * which drops one that is older than a pushed room state.
 *
 * Lifecycle: the interval, the return listener and the connection subscription
 * end when the screen unmounts, and nothing is set after that.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { REPORT_INTERVAL_MS } from "@proximity/shared/protocol";
import { log as rootLog } from "../lib/log";
import type { PositionChoice } from "../lib/positionSource";
import { useAppServices, type AppServices } from "./appServices";
import { useAppReturnedToFront } from "./useAppReturnedToFront";
import type { RoomStateReplies } from "./useRoomState";

const log = rootLog.child({ module: "positionKeeper" });

/** How the last report went. */
export type ReportStatus =
  | { readonly kind: "starting" }
  | { readonly kind: "reported" }
  | { readonly kind: "permissionRefused" }
  | { readonly kind: "unavailable" }
  | { readonly kind: "notDelivered" }
  | { readonly kind: "refused" }
  | { readonly kind: "notConfigured" };

/** Chooses the position to report, with or without asking for the permission. */
type Chooser = () => Promise<PositionChoice>;

/** Sends one report with the position `choose` gives, and hands its reply to `replies`. */
async function sendReport(
  services: AppServices,
  choose: Chooser,
  replies: RoomStateReplies,
): Promise<ReportStatus> {
  const { client, nickname } = services;
  if (client === null) {
    return { kind: "notConfigured" };
  }
  const choice = await choose();
  if (choice.kind !== "position") {
    return choice;
  }
  const ticket = replies.requestSent();
  const sent = await client.request("position:report", {
    position: choice.position,
    nickname,
  });
  if (!sent.isDelivered) {
    return { kind: "notDelivered" };
  }
  if (!sent.reply.ok) {
    log.warn("position report refused", { code: sent.reply.code });
    return { kind: "refused" };
  }
  replies.replied(ticket, sent.reply.data);
  return { kind: "reported" };
}

/** Reports the position as rule 1 says, and returns how the last report went. */
export function usePositionKeeper(replies: RoomStateReplies): ReportStatus {
  const services = useAppServices();
  const { client, positions } = services;
  const [status, setStatus] = useState<ReportStatus>(
    client === null ? { kind: "notConfigured" } : { kind: "starting" },
  );
  const isMounted = useRef(true);
  const isReporting = useRef(false);

  const latest = useRef({ services, replies });
  useEffect(() => {
    latest.current = { services, replies };
  });

  /** Reports with `choose`, unless a report is in flight, with the newest services and replies. */
  const report = useCallback((choose: Chooser): void => {
    if (isReporting.current) {
      return;
    }
    isReporting.current = true;
    void sendReport(latest.current.services, choose, latest.current.replies)
      .catch((error: unknown): ReportStatus => {
        log.error("position report failed", { error });
        return { kind: "unavailable" };
      })
      .then((next) => {
        isReporting.current = false;
        if (isMounted.current) {
          setStatus(next);
        }
      });
  }, []);

  useEffect(() => {
    isMounted.current = true;
    report(() => positions.choose());
    const timer = setInterval(() => {
      report(() => positions.chooseWithoutAsking());
    }, REPORT_INTERVAL_MS);
    return () => {
      isMounted.current = false;
      clearInterval(timer);
    };
    // Once per screen: the report on open is the only one that may ask.
  }, [positions, report]);

  useEffect(() => {
    if (client === null) {
      return undefined;
    }
    let wasConnected = client.snapshot().state === "connected";
    return client.subscribe(() => {
      const isConnected = client.snapshot().state === "connected";
      if (isConnected && !wasConnected) {
        report(() => positions.chooseWithoutAsking());
      }
      wasConnected = isConnected;
    });
  }, [client, positions, report]);

  useAppReturnedToFront(() => {
    report(() => positions.chooseWithoutAsking());
  });

  return status;
}
