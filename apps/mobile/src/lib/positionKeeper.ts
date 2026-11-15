/**
 * When the app reports its position (`docs/specs/002-core-loop.md`, rules 1
 * to 3): once when the chat screen opens, which may ask for the location
 * permission; when the person presses Try again on the refused page, which
 * may ask too; when the connection comes back; when the app returns to the
 * front; and every `REPORT_INTERVAL`.
 *
 * At most one report is in flight: a trigger while one is on its way is
 * dropped. With no position nothing is sent, and a reading too rough to use
 * is no position. While the connection is replaced
 * or stopped nothing is attempted, since nothing can be sent. Once closed it
 * reports nothing more and hands on no reply or status.
 *
 * A report still on its way when the connection stops ends as "stopped", not
 * as "not delivered", since the app will not try again.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own;
 * its timer, its sources and its sending are handed in.
 *
 * Owns: whether a report is in flight, whether it is closed, the interval's
 * cancel, and whether the connection was connected when last told.
 */

import type { Position } from "@proximity/shared";
import type { RequestReply, RoomState } from "@proximity/shared/protocol";
import type { PositionChoice } from "./positionSource";
import type { RoughVerdict } from "./roughReading";
import {
  isConnectionStopped,
  type ConnectionState,
  type RequestOutcome,
} from "./socketClient";

/** A refusal code of `position:report`, the common ones included. */
export type ReportRefusalCode = Extract<
  RequestReply<"position:report">,
  { ok: false }
>["code"];

/** How the last report went, or why none could go. */
export type ReportStatus =
  | { readonly kind: "starting" }
  | { readonly kind: "reported" }
  | { readonly kind: "permissionRefused" }
  | { readonly kind: "unavailable" }
  | { readonly kind: RoughVerdict }
  | { readonly kind: "notDelivered" }
  | { readonly kind: "refused"; readonly code: ReportRefusalCode }
  | { readonly kind: "notConfigured" }
  | { readonly kind: "stopped" };

/** Stops a recurring task. */
export type Cancel = () => void;

/** What the keeper is given. */
export interface PositionKeeperSources {
  /** Chooses the position to report, asking for the permission if needed. */
  readonly chooseAsking: () => Promise<PositionChoice>;
  /** Chooses the position to report without asking for the permission. */
  readonly chooseWithoutAsking: () => Promise<PositionChoice>;
  /** Sends one report. */
  readonly send: (
    position: Position,
  ) => Promise<RequestOutcome<"position:report">>;
  /** The connection's state now; `null` when the app has no server. */
  readonly connectionState: () => ConnectionState | null;
  /** Notes a report going out, for the room state, and returns its ticket. */
  readonly requestSent: () => number;
  /** Hands a report's reply to the room state, with its ticket. */
  readonly replied: (ticket: number, state: RoomState) => void;
  /** Runs `task` every `intervalMs` until cancelled. */
  readonly every: (intervalMs: number, task: () => void) => Cancel;
  readonly intervalMs: number;
  /** Told how each report went. */
  readonly onStatus: (status: ReportStatus) => void;
  /** Told of a report that failed in a way nothing else says. */
  readonly onFailure: (error: unknown) => void;
}

/** The triggers of rule 1, for the screen to call. */
export interface PositionKeeper {
  /** The screen opened: one report, which may ask, and the interval starts. */
  open(): void;
  /** The connection's state changed: a report if it has come back. */
  connectionChanged(): void;
  /** The app returned to the front: a report. */
  returnedToFront(): void;
  /**
   * The person pressed Try again: a report that may ask for the permission.
   * Returns whether it went; it does not while another report is on its way.
   */
  askAgain(): boolean;
  /** The screen went away: nothing more is reported or handed on. */
  close(): void;
}

function isStopped(state: ConnectionState | null): boolean {
  return state !== null && isConnectionStopped(state);
}

/** A keeper over `sources`; nothing happens until `open`. */
export function createPositionKeeper(
  sources: PositionKeeperSources,
): PositionKeeper {
  let isInFlight = false;
  let isClosed = false;
  let cancelInterval: Cancel | null = null;
  let wasConnected = sources.connectionState() === "connected";
  // Read through a function: `close` can run while a report awaits, which a
  // narrowed variable would not show.
  const hasClosed = (): boolean => isClosed;

  /** "Stopped" when the connection is now replaced or stopped, else `status`. */
  function unlessStopped(status: ReportStatus): ReportStatus {
    return isStopped(sources.connectionState()) ? { kind: "stopped" } : status;
  }

  /** Sends one report with the position `choose` gives. Returns `null` when the keeper closed meanwhile. */
  async function reportWith(
    choose: () => Promise<PositionChoice>,
  ): Promise<ReportStatus | null> {
    const choice = await choose();
    if (hasClosed()) {
      return null;
    }
    if (choice.kind !== "position") {
      return unlessStopped(choice);
    }
    if (isStopped(sources.connectionState())) {
      return { kind: "stopped" };
    }
    const ticket = sources.requestSent();
    const sent = await sources.send(choice.position);
    if (hasClosed()) {
      return null;
    }
    if (!sent.isDelivered) {
      return unlessStopped({ kind: "notDelivered" });
    }
    if (!sent.reply.ok) {
      return { kind: "refused", code: sent.reply.code };
    }
    sources.replied(ticket, sent.reply.data);
    return { kind: "reported" };
  }

  function report(choose: () => Promise<PositionChoice>): void {
    if (isClosed || isInFlight) {
      return;
    }
    const state = sources.connectionState();
    if (state === null) {
      sources.onStatus({ kind: "notConfigured" });
      return;
    }
    if (isStopped(state)) {
      sources.onStatus({ kind: "stopped" });
      return;
    }
    isInFlight = true;
    void reportWith(choose)
      .catch((error: unknown): ReportStatus | null => {
        sources.onFailure(error);
        return { kind: "unavailable" };
      })
      .then((status) => {
        isInFlight = false;
        if (status !== null && !isClosed) {
          sources.onStatus(status);
        }
      });
  }

  return {
    open() {
      if (isClosed || cancelInterval !== null) {
        return;
      }
      report(sources.chooseAsking);
      cancelInterval = sources.every(sources.intervalMs, () => {
        report(sources.chooseWithoutAsking);
      });
    },
    connectionChanged() {
      const state = sources.connectionState();
      const isConnected = state === "connected";
      const hasComeBack = isConnected && !wasConnected;
      wasConnected = isConnected;
      if (hasComeBack) {
        report(sources.chooseWithoutAsking);
      } else if (isStopped(state) && !isClosed) {
        sources.onStatus({ kind: "stopped" });
      }
    },
    returnedToFront() {
      report(sources.chooseWithoutAsking);
    },
    askAgain() {
      if (isClosed || isInFlight) {
        return false;
      }
      report(sources.chooseAsking);
      return isInFlight;
    },
    close() {
      isClosed = true;
      cancelInterval?.();
      cancelInterval = null;
    },
  };
}
