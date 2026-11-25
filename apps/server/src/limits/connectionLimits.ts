/**
 * Who may open a socket, and whose position report may be stored: the limits
 * that keep a script on one address, or a few, from filling the server
 * (`docs/DEPLOY.md`, "Limits").
 *
 * Every limit is a number in `LimitConfig`, and a limit that is `null` admits
 * everything. The limits per address are generous, since a venue's Wi-Fi puts
 * a room full of people behind one address; the caps on the whole server and
 * on each socket are what hold.
 *
 * - Open sockets on the whole server, and from one address. A socket is
 *   counted from its admission until it closes.
 * - New sockets one address may open in a minute, counted at admission, so a
 *   refused attempt costs nothing and a refused client that keeps trying is
 *   let in once a window ends.
 * - User ids present, reported within `ACTIVE_WINDOW`, on the whole server and
 *   from one address. A socket whose id is not present is refused at the
 *   handshake when either is full. Ids are refused there only: every report
 *   an admitted socket has stored makes its id present, so the ids present
 *   can pass a cap by the sockets admitted before it filled.
 * - Reports one socket may have stored: one per `MIN_REPORT_INTERVAL_MS`. The
 *   first report of a socket is always stored, so its user has a member key
 *   before any report of theirs is answered without being stored.
 *
 * Before any of that, a connection that has not yet asked for a socket, of
 * which a script could open any number, is refused once its address, or the
 * server, holds `CONNECTION_HEADROOM` times its socket limit of them. The
 * margin lets a refusal at the socket, which tells the client why, come first.
 *
 * Owns: the counts of open connections and sockets, by address and in all;
 * the new-socket windows; each present id's address and newest report; each
 * socket's newest stored report.
 * Delegates: the windows, to `WindowCounter`.
 * Invariants: an address key and a user id are held here and nowhere else:
 * nothing here logs. What is kept is bounded: the counts of open connections
 * and sockets by what is open, which the limits cap, and which are kept
 * whether or not a limit is set; the windows by `MAX_TRACKED_ADDRESSES`, and
 * none when the limit on new sockets is unset; the present ids by `MAX_IDS`
 * plus the sockets open, or by the room store's own reports for the same
 * window when only the limit per address is set, and none when neither id
 * limit is set. A release runs once, however often it is called.
 */

import type { LimitConfig } from "../config.ts";
import { WindowCounter } from "./windowCounter.ts";

/** The name of each limit, as a refusal is logged with it. */
export type LimitName =
  | "serverConnections"
  | "addressConnections"
  | "serverSockets"
  | "addressSockets"
  | "addressNewSockets"
  | "serverIds"
  | "addressIds";

/** How many connections not yet holding a socket each socket limit allows, as a multiple of it. */
export const CONNECTION_HEADROOM = 2;

/** The window of the limit on new sockets. */
export const NEW_SOCKET_WINDOW_MS = 60_000;

/** The most addresses whose new-socket window is kept at once. */
export const MAX_TRACKED_ADDRESSES = 20_000;

/** Undoes a count. Calling it again does nothing. */
export type Release = () => void;

/** One admitted socket's part of the limits. */
export interface SocketTicket {
  /** Ends the socket's count. */
  readonly release: Release;
  /**
   * Whether a report this socket sent now may be stored, and records it when
   * it may: refused only when the socket's last stored report is less than
   * `MIN_REPORT_INTERVAL_MS` old, so a socket's first report is always stored.
   * A stored report makes its id present, whatever the id limits.
   */
  admitReport(nowMs: number): boolean;
}

/** The answer to a socket's handshake. */
export type SocketAdmission =
  | { readonly isAdmitted: true; readonly ticket: SocketTicket }
  | { readonly isAdmitted: false; readonly limit: LimitName };

/** An id present on the server: the address it last reported from, and when. */
interface Presence {
  readonly key: string;
  readonly lastMs: number;
}

/** Adds `by` to `key`'s count, deleting the key when it falls to 0. */
function bump(counts: Map<string, number>, key: string, by: number): void {
  const count = (counts.get(key) ?? 0) + by;
  if (count <= 0) {
    counts.delete(key);
  } else {
    counts.set(key, count);
  }
}

/** Whether `count` has reached `limit`; never, when there is no limit. */
function isFull(count: number, limit: number | null): boolean {
  return limit !== null && count >= limit;
}

/** A limit times the headroom; `null` stays `null`. */
function withHeadroom(limit: number | null): number | null {
  return limit === null ? null : limit * CONNECTION_HEADROOM;
}

/** The limits on clients, for one server. */
export class ConnectionLimits {
  private readonly config: LimitConfig;
  private readonly activeWindowMs: number;
  private readonly connections = new Map<string, number>();
  private connectionTotal = 0;
  private readonly sockets = new Map<string, number>();
  private socketTotal = 0;
  private readonly newSockets: WindowCounter | null;
  private readonly isTrackingIds: boolean;
  private readonly present = new Map<string, Presence>();
  private readonly presentByKey = new Map<string, number>();

  /** Limits clients by `config`, counting an id present for `activeWindowMs` after its last stored report. */
  constructor(config: LimitConfig, activeWindowMs: number) {
    this.config = config;
    this.activeWindowMs = activeWindowMs;
    this.newSockets =
      config.maxNewSocketsPerAddressPerMinute === null
        ? null
        : new WindowCounter({
            limit: config.maxNewSocketsPerAddressPerMinute,
            windowMs: NEW_SOCKET_WINDOW_MS,
            maxKeys: MAX_TRACKED_ADDRESSES,
          });
    this.isTrackingIds =
      config.maxIds !== null || config.maxIdsPerAddress !== null;
  }

  /** What is kept now, for the test that it stays bounded. */
  get sizes(): {
    readonly connectionKeys: number;
    readonly socketKeys: number;
    readonly windowKeys: number;
    readonly presentIds: number;
    readonly presentKeys: number;
  } {
    return {
      connectionKeys: this.connections.size,
      socketKeys: this.sockets.size,
      windowKeys: this.newSockets?.keyCount ?? 0,
      presentIds: this.present.size,
      presentKeys: this.presentByKey.size,
    };
  }

  /** The limit that refuses a new connection from `key`, before it asks for a socket; `null` when none does. */
  refuseConnection(key: string): LimitName | null {
    if (isFull(this.connectionTotal, withHeadroom(this.config.maxSockets))) {
      return "serverConnections";
    }
    if (
      isFull(
        this.connections.get(key) ?? 0,
        withHeadroom(this.config.maxSocketsPerAddress),
      )
    ) {
      return "addressConnections";
    }
    return null;
  }

  /** Counts a connection from `key` as open, until the release is called. */
  connectionOpened(key: string): Release {
    this.connectionTotal += 1;
    bump(this.connections, key, 1);
    let isReleased = false;
    return () => {
      if (!isReleased) {
        isReleased = true;
        this.connectionTotal -= 1;
        bump(this.connections, key, -1);
      }
    };
  }

  /** Admits a socket from `key` for `userId` now, counting it, or names the limit that refuses it. */
  admitSocket(key: string, userId: string, nowMs: number): SocketAdmission {
    const limit = this.refuseSocket(key, userId, nowMs);
    if (limit !== null) {
      return { isAdmitted: false, limit };
    }
    this.socketTotal += 1;
    bump(this.sockets, key, 1);
    this.newSockets?.record(key, nowMs);
    let isReleased = false;
    let lastReportMs: number | null = null;
    return {
      isAdmitted: true,
      ticket: {
        release: () => {
          if (!isReleased) {
            isReleased = true;
            this.socketTotal -= 1;
            bump(this.sockets, key, -1);
          }
        },
        admitReport: (reportMs) => {
          const interval = this.config.minReportIntervalMs;
          if (
            interval !== null &&
            lastReportMs !== null &&
            reportMs - lastReportMs < interval
          ) {
            return false;
          }
          this.notePresent(key, userId, reportMs);
          lastReportMs = reportMs;
          return true;
        },
      },
    };
  }

  /** The limit that refuses a socket from `key` for `userId` now; `null` when none does. */
  private refuseSocket(
    key: string,
    userId: string,
    nowMs: number,
  ): LimitName | null {
    if (isFull(this.socketTotal, this.config.maxSockets)) {
      return "serverSockets";
    }
    if (isFull(this.sockets.get(key) ?? 0, this.config.maxSocketsPerAddress)) {
      return "addressSockets";
    }
    if ((this.newSockets?.wait(key, nowMs) ?? null) !== null) {
      return "addressNewSockets";
    }
    return this.refuseId(key, userId, nowMs);
  }

  /** The id limit that keeps `userId` from becoming present from `key` now; `null` when it is present there already or none does. */
  private refuseId(
    key: string,
    userId: string,
    nowMs: number,
  ): LimitName | null {
    if (!this.isTrackingIds) {
      return null;
    }
    this.forgetAbsent(nowMs);
    if (this.present.get(userId)?.key === key) {
      return null;
    }
    const isNew = !this.present.has(userId);
    if (isNew && isFull(this.present.size, this.config.maxIds)) {
      return "serverIds";
    }
    if (isFull(this.presentByKey.get(key) ?? 0, this.config.maxIdsPerAddress)) {
      return "addressIds";
    }
    return null;
  }

  /** Records a stored report of `userId` from `key` now, making the id present there. */
  private notePresent(key: string, userId: string, nowMs: number): void {
    if (!this.isTrackingIds) {
      return;
    }
    this.forgetAbsent(nowMs);
    const before = this.present.get(userId);
    if (before !== undefined) {
      this.present.delete(userId);
      bump(this.presentByKey, before.key, -1);
    }
    // Deleted and set again, so the map stays in the order of each id's newest report.
    this.present.set(userId, { key, lastMs: nowMs });
    bump(this.presentByKey, key, 1);
  }

  /** Drops, from the front, every id whose newest report is `ACTIVE_WINDOW` old by `nowMs`. */
  private forgetAbsent(nowMs: number): void {
    for (const [userId, presence] of this.present) {
      if (presence.lastMs + this.activeWindowMs > nowMs) {
        return;
      }
      this.present.delete(userId);
      bump(this.presentByKey, presence.key, -1);
    }
  }
}
