/**
 * When the phone was not listening to its room: the stretches of time during
 * which the connection was anything but connected, each from a start to an
 * end in the server's time, as a reducer.
 *
 * A silence on the room's line says the room was quiet. The phone knows only
 * that it heard nothing, and the server keeps no messages, so what was said
 * while the phone was not connected never reaches it. Where such a stretch
 * overlaps the gap between two lines, the conversation draws a not-heard
 * stretch in place of a silence (`transcriptRows.ts`).
 *
 * The record starts before the first connection and notes nothing until the
 * connection has first been connected: no line can be older than that, and
 * the client starts as reconnecting with no server time. A stretch opens when
 * the connection leaves `connected` and closes when it returns; a replaced or
 * stopped connection never returns, so its stretch stays open. A stretch is
 * dropped only once it ends before the oldest line the log keeps, never by
 * count: a cap by number would turn an old not-heard stretch back into a
 * silence at the next drop, which states something false. The record knows
 * no rooms: its stretches are times, so a change of room or a merge keeps
 * them.
 *
 * A phone that suspended the app without its connection being seen to drop
 * is counted as having listened.
 *
 * Owns: the stretches not heard, and when one is dropped.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import type { LogEntry } from "./messageLog";
import type { ConnectionState } from "./socketClient";

/** A stretch of time the phone was not connected, in the server's epoch milliseconds. */
export interface NotHeardStretch {
  readonly fromMs: number;
  /** When the connection returned; `null` while it has not. */
  readonly toMs: number | null;
}

/** What the phone knows of when it was not listening. */
export interface Listening {
  /** Whether the connection has been connected at least once; nothing is noted before. */
  readonly hasConnected: boolean;
  /** Oldest first; only the last can be open. */
  readonly stretches: readonly NotHeardStretch[];
}

/** What changes the record. */
export type ListeningAction =
  | {
      /** The connection is now in `state`, at `atMs` by the server's clock (the phone's own before the first welcome). */
      readonly type: "connection";
      readonly state: ConnectionState;
      readonly atMs: number;
    }
  | {
      /** The log now keeps lines whose oldest time is `oldestAtMs`; `null` when it keeps none with a time. */
      readonly type: "linesKept";
      readonly oldestAtMs: number | null;
    };

/** The record before the first connection. */
export const NOT_YET_LISTENING: Listening = {
  hasConnected: false,
  stretches: [],
};

/** The record after the connection changed to `state` at `atMs`; `record` itself when nothing changes. */
function connectionChanged(
  record: Listening,
  state: ConnectionState,
  atMs: number,
): Listening {
  const last = record.stretches[record.stretches.length - 1];
  const isOpen = last !== undefined && last.toMs === null;
  if (state === "connected") {
    if (!record.hasConnected) {
      return { hasConnected: true, stretches: record.stretches };
    }
    if (last === undefined || !isOpen) {
      return record;
    }
    return {
      hasConnected: true,
      stretches: [
        ...record.stretches.slice(0, -1),
        { fromMs: last.fromMs, toMs: atMs },
      ],
    };
  }
  if (!record.hasConnected || isOpen) {
    return record;
  }
  return {
    hasConnected: true,
    stretches: [...record.stretches, { fromMs: atMs, toMs: null }],
  };
}

/** The record with every stretch that ended before `oldestAtMs` dropped; `record` itself when none did. */
function linesKept(record: Listening, oldestAtMs: number | null): Listening {
  if (oldestAtMs === null) {
    return record;
  }
  const kept = record.stretches.filter(
    (stretch) => stretch.toMs === null || stretch.toMs >= oldestAtMs,
  );
  return kept.length === record.stretches.length
    ? record
    : { ...record, stretches: kept };
}

/** The record after `action`. */
export function listeningReducer(
  record: Listening,
  action: ListeningAction,
): Listening {
  switch (action.type) {
    case "connection":
      return connectionChanged(record, action.state, action.atMs);
    case "linesKept":
      return linesKept(record, action.oldestAtMs);
  }
}

/**
 * When the line `entry` was sent, by the server's clock. Returns `null` for
 * a line with no time: a marker, and the reader's own line not yet
 * delivered, whose time only its delivered copy carries.
 */
export function lineSentAtMs(entry: LogEntry): number | null {
  switch (entry.kind) {
    case "delivered":
      return entry.message.sentAtMs;
    case "voice":
      return entry.memo.sentAtMs;
    case "pending":
    case "sent":
    case "notDelivered":
    case "refused":
    case "marker":
      return null;
  }
}

/** The earliest time of a line the log keeps (`lineSentAtMs`). Returns `null` when the log keeps no line with a time. */
export function oldestLineAtMs(entries: readonly LogEntry[]): number | null {
  let oldest: number | null = null;
  for (const entry of entries) {
    const sentAtMs = lineSentAtMs(entry);
    if (sentAtMs !== null && (oldest === null || sentAtMs < oldest)) {
      oldest = sentAtMs;
    }
  }
  return oldest;
}

/**
 * Whether the phone was not listening for some of the time from `fromMs` to
 * `toMs`: whether any stretch of `record` overlaps it. A stretch that ends
 * exactly as the time begins, or begins exactly as it ends, does not.
 */
export function wasNotHeard(
  record: Listening,
  fromMs: number,
  toMs: number,
): boolean {
  return record.stretches.some(
    (stretch) =>
      stretch.fromMs < toMs && (stretch.toMs === null || stretch.toMs > fromMs),
  );
}
