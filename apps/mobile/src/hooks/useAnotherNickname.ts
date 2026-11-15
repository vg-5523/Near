/**
 * Asking the server for another nickname in the reader's room, for the chat
 * screen. Every rule (whether the control may be pressed, where an answer is
 * filed, what is shown and for how long) is `nicknameChoice.ts`'s; this only
 * wires them to the client and to the room the screen holds.
 *
 * The new nickname itself arrives as a pushed room state, before the reply.
 *
 * Lifecycle: no answer changes anything after the screen unmounts.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { log as rootLog } from "../lib/log";
import {
  FIRST_STAY,
  NO_REQUEST,
  afterAnother,
  anotherResult,
  canAskAnother,
  followRoom,
  isAskingIn,
  shownResult,
  startAsking,
  type AnotherResult,
  type AnotherState,
} from "../lib/nicknameChoice";
import { useAppServices } from "./appServices";
import { useConnection } from "./useConnection";

const log = rootLog.child({ module: "anotherNickname" });

/** Whether the reader may ask for another nickname in the room `roomId`, whether a request sent in this stay is on its way, the way to ask, and the result to show in this stay. */
export function useAnotherNickname(roomId: string | null): {
  readonly canAsk: boolean;
  readonly isAsking: boolean;
  readonly ask: () => void;
  readonly result: Exclude<AnotherResult, "changed"> | null;
} {
  const { client } = useAppServices();
  const connection = useConnection();
  const [stay, setStay] = useState(FIRST_STAY);
  const [state, setState] = useState<AnotherState>(NO_REQUEST);
  // Read and written inside `ask`, so a second press before a render commits is refused too.
  const latest = useRef(state);
  const isMounted = useRef(true);

  const current = followRoom(stay, roomId);
  if (current !== stay) {
    setStay(current);
  }

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const ask = useCallback(() => {
    if (client === null) {
      return;
    }
    const sent = current;
    const isAllowed = canAskAnother({
      roomId: sent.roomId,
      connectionState: client.snapshot().state,
      state: latest.current,
    });
    if (!isAllowed || sent.roomId === null) {
      return;
    }
    latest.current = startAsking(latest.current, sent);
    setState(latest.current);
    void client
      .request("nickname:another", { roomId: sent.roomId })
      .then((outcome) => {
        const result = anotherResult(outcome);
        if (result !== "changed") {
          log.debug("nickname change not made", { result });
        }
        latest.current = afterAnother(latest.current, sent, result);
        if (isMounted.current) {
          setState(latest.current);
        }
      });
  }, [client, current]);

  return {
    canAsk: canAskAnother({
      roomId,
      connectionState: connection?.state ?? null,
      state,
    }),
    isAsking: isAskingIn(state, current),
    ask,
    result: shownResult(state, current),
  };
}
