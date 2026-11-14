/**
 * Asking the server for another nickname in the reader's room, for the chat
 * screen. Whether the control may be pressed, and what each answer becomes,
 * are `nicknameChoice.ts`'s; this only wires them to the client.
 *
 * The new nickname itself arrives as a pushed room state, before the reply.
 * The result shown is the last request's, and only while the reader is in the
 * room it was sent for.
 *
 * Lifecycle: no answer changes anything after the screen unmounts.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { log as rootLog } from "../lib/log";
import {
  NO_REQUEST,
  afterAnother,
  anotherResult,
  canAskAnother,
  type AnotherResult,
  type AnotherState,
} from "../lib/nicknameChoice";
import { useAppServices } from "./appServices";
import { useConnection } from "./useConnection";

const log = rootLog.child({ module: "anotherNickname" });

/** Whether the reader may ask for another nickname in the room `roomId`, the way to ask, and the last request's result in this room. */
export function useAnotherNickname(roomId: string | null): {
  readonly canAsk: boolean;
  readonly ask: () => void;
  /** The last request's result, when it was sent for the room the reader is in now; `null` otherwise. */
  readonly result: AnotherResult | null;
} {
  const { client } = useAppServices();
  const connection = useConnection();
  const [state, setState] = useState<AnotherState>(NO_REQUEST);
  const [last, setLast] = useState<{
    readonly roomId: string;
    readonly result: AnotherResult;
  } | null>(null);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const canAsk = canAskAnother({
    roomId,
    connectionState: connection?.state ?? null,
    state,
  });

  const ask = useCallback(() => {
    if (client === null || roomId === null) {
      return;
    }
    const isAllowed = canAskAnother({
      roomId,
      connectionState: client.snapshot().state,
      state,
    });
    if (!isAllowed) {
      return;
    }
    setState({ ...state, isAsking: true });
    void client.request("nickname:another", { roomId }).then((outcome) => {
      if (!isMounted.current) {
        return;
      }
      const result = anotherResult(outcome);
      if (result !== "changed") {
        log.debug("nickname change not made", { result });
      }
      setState((current) => afterAnother(current, roomId, result));
      setLast({ roomId, result });
    });
  }, [client, roomId, state]);

  return {
    canAsk,
    ask,
    result: last !== null && last.roomId === roomId ? last.result : null,
  };
}
