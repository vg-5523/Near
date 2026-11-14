/**
 * The user's room state, kept current for the chat screen: pushed by the
 * server as `room:state`, and given in the reply to each report.
 *
 * A reply whose request went out before a `room:state` arrived is ignored, as
 * `replyOrder.ts` explains. The subscription is made in this hook's effect,
 * which runs before the effects of hooks called after it, so the screen calls
 * this hook before the one that sends the first report.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RoomState } from "@proximity/shared/protocol";
import { createReplyOrder } from "../lib/replyOrder";
import { useAppServices } from "./appServices";

/** What a report needs from the room state: a ticket before it goes out, and where its reply goes. */
export interface RoomStateReplies {
  /** Notes that a report is going out, and returns the ticket its reply is given back with. */
  readonly requestSent: () => number;
  /** Takes a report's reply, unless a pushed room state arrived since its request went out. */
  readonly replied: (ticket: number, state: RoomState) => void;
}

/** The room state, and the way reports hand their replies to it. */
export function useRoomState(): {
  /** The newest room state. `null` until the server has told this user anything. */
  readonly roomState: RoomState | null;
  readonly replies: RoomStateReplies;
} {
  const { client } = useAppServices();
  const [roomState, setRoomState] = useState<RoomState | null>(null);
  const order = useRef(createReplyOrder());

  useEffect(() => {
    if (client === null) {
      return undefined;
    }
    return client.on("room:state", (state) => {
      order.current.eventArrived();
      setRoomState(state);
    });
  }, [client]);

  const requestSent = useCallback(() => order.current.requestSent(), []);
  const replied = useCallback((ticket: number, state: RoomState) => {
    if (order.current.isReplyCurrent(ticket)) {
      setRoomState(state);
    }
  }, []);
  const replies = useMemo(
    () => ({ requestSent, replied }),
    [requestSent, replied],
  );

  return { roomState, replies };
}
