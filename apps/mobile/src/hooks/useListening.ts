/**
 * When the phone was not listening to its room, kept for the room page: the
 * record of `listening.ts`, fed the connection's state and the log's oldest
 * line.
 *
 * The connection is read from the client itself, not from a render: its
 * state when the page mounts, since the client tells only of a change and a
 * page that mounts already connected would otherwise note nothing until the
 * next drop and return; then each change as the client tells it, so two
 * changes between renders are both noted. Each is dated by the server's
 * clock at that moment (`serverNowMs`), the phone's own before the first
 * welcome. After each change to the log the record is told the oldest line
 * the log keeps, so a stretch that ended before it is dropped.
 *
 * Every rule is `listening.ts`'s; this only wires it to the client and the
 * log.
 *
 * Lifecycle: the subscription ends when the page unmounts or the client
 * changes. The record lives as long as the page.
 */

import { useEffect, useReducer } from "react";
import {
  NOT_YET_LISTENING,
  listeningReducer,
  oldestLineAtMs,
  type Listening,
} from "../lib/listening";
import type { LogEntry } from "../lib/messageLog";
import { serverNowMs } from "../lib/serverClock";
import { useAppServices } from "./appServices";

/** What the phone knows of when it was not listening, for the log's lines `entries`. */
export function useListening(entries: readonly LogEntry[]): Listening {
  const { client } = useAppServices();
  const [listening, dispatch] = useReducer(listeningReducer, NOT_YET_LISTENING);

  useEffect(() => {
    if (client === null) {
      return undefined;
    }
    const note = () => {
      const { state, lastWelcome } = client.snapshot();
      dispatch({
        type: "connection",
        state,
        atMs: serverNowMs(lastWelcome, Date.now()),
      });
    };
    note();
    return client.subscribe(note);
  }, [client]);

  useEffect(() => {
    dispatch({ type: "linesKept", oldestAtMs: oldestLineAtMs(entries) });
  }, [entries]);

  return listening;
}
