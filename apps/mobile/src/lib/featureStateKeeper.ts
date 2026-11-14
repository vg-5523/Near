/**
 * A feature's state, kept by room id for a feature that follows rooms: the
 * newest whole state the server pushed or answered for each room, shown when
 * that room is the one the screen holds.
 *
 * A pushed room state reaches the screen a render after it arrives, and the
 * server pushes a newcomer's feature state right behind their room state. So
 * a state is kept from the event listener itself, by its own room id, and
 * nothing is ever dropped for naming a room the screen does not hold yet.
 *
 * The server pushes nothing when an app reopens or a second tab connects, so
 * the keeper asks for the held room's state each time the connection becomes
 * connected, and whenever a room is learnt from a reply. A reply whose request
 * went out before a push for the same room arrived is older than that push and
 * is ignored; a push for another room does not touch it. That is right only
 * because a feature pushes every change, whole, to every connected member.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own;
 * its event and its request are handed in.
 *
 * Owns: the states kept, the order of each room's pushes against its replies,
 * the room last noted, and whether the connection was connected when last
 * told.
 */

import { log as rootLog } from "./log";
import { createReplyOrder, type ReplyOrder } from "./replyOrder";
import type { ConnectionState, SocketClient } from "./socketClient";

const log = rootLog.child({ module: "featureStateKeeper" });

/** How many rooms' states a keeper holds: those told most recently. */
export const KEPT_ROOMS = 4;

/** A feature's whole-state event and its catch-up request. A module-level constant, the same on every render. */
export interface FeatureStateSource<S> {
  /** Subscribes to the event. Returns the way to stop. */
  readonly follow: (
    client: Pick<SocketClient, "on">,
    keep: (state: S) => void,
  ) => () => void;
  /** Asks for one room's state. Resolves to `null` when it was not delivered or was refused. Never rejects. */
  readonly ask: (
    client: Pick<SocketClient, "request">,
    roomId: string,
  ) => Promise<S | null>;
}

/** A feature's states by room id. */
export interface FeatureStateKeeper<S> {
  /** The newest state told for this room, the same object until a newer one is kept. `null` for no room, or none told. */
  stateFor(roomId: string | null): S | null;
  /** Calls `listener` whenever a state is kept. Returns the way to stop. */
  subscribe(listener: () => void): () => void;
  /** Notes the room the screen holds. Asks the server when it is another room than the last one noted and was learnt from a reply, or is the first noted. */
  roomHeld(roomId: string | null, isFromReply: boolean): void;
  /** Notes the connection's state. Asks the server for the room held each time it becomes `connected`. */
  connectionChanged(state: ConnectionState): void;
  /** Stops following. Nothing is kept after it. */
  stop(): void;
}

/** A keeper that holds the states of the `KEPT_ROOMS` rooms told most recently. */
export function createFeatureStateKeeper<
  S extends { readonly roomId: string },
>(parts: {
  readonly follow: (keep: (state: S) => void) => () => void;
  readonly ask: (roomId: string) => Promise<S | null>;
}): FeatureStateKeeper<S> {
  const states = new Map<string, S>();
  const orders = new Map<string, ReplyOrder>();
  const listeners = new Set<() => void>();
  let held: string | null = null;
  let hasNoted = false;
  let wasConnected = false;
  let isStopped = false;

  function orderFor(roomId: string): ReplyOrder {
    let order = orders.get(roomId);
    if (order === undefined) {
      order = createReplyOrder();
      orders.set(roomId, order);
    }
    return order;
  }

  function keep(state: S): void {
    states.delete(state.roomId);
    states.set(state.roomId, state);
    for (const roomId of states.keys()) {
      if (states.size <= KEPT_ROOMS) {
        break;
      }
      states.delete(roomId);
    }
    for (const listener of [...listeners]) {
      try {
        listener();
      } catch (error: unknown) {
        log.error("feature state listener failed", { error });
      }
    }
  }

  function ask(roomId: string): void {
    const order = orderFor(roomId);
    const ticket = order.requestSent();
    void parts.ask(roomId).then((state) => {
      if (
        isStopped ||
        state === null ||
        state.roomId !== roomId ||
        !order.isReplyCurrent(ticket)
      ) {
        return;
      }
      keep(state);
    });
  }

  const unfollow = parts.follow((state) => {
    if (isStopped) {
      return;
    }
    orderFor(state.roomId).eventArrived();
    keep(state);
  });

  return {
    stateFor: (roomId) =>
      roomId === null ? null : (states.get(roomId) ?? null),
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    roomHeld(roomId, isFromReply) {
      const isFirst = !hasNoted;
      const isAnother = roomId !== held;
      hasNoted = true;
      held = roomId;
      if (roomId !== null && isAnother && (isFromReply || isFirst)) {
        ask(roomId);
      }
    },
    connectionChanged(state) {
      const isConnected = state === "connected";
      if (isConnected && !wasConnected && held !== null) {
        ask(held);
      }
      wasConnected = isConnected;
    },
    stop() {
      isStopped = true;
      unfollow();
      states.clear();
      listeners.clear();
    },
  };
}
