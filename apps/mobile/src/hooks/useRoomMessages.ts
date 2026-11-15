/**
 * The messages of the room the user is in, and sending a new one, for the room
 * page (`docs/specs/002-core-loop.md`, rules 10 to 14).
 *
 * The log follows the room state the screen holds, and also every pushed
 * `room:state` the moment it arrives, so that a message for a new room that
 * comes right after its room state is not dropped while the screen catches up.
 * Both go through `roomAction`, so the room id and the reader's member key
 * reach the log together.
 *
 * The screen's room state is dispatched with its nickname and `mergedFrom`,
 * and with `joined` empty: a `joined` belongs to the one pushed state that
 * carried it, which the push listener has already dispatched.
 *
 * The pushes are followed by `followRoomPushes`, whose tests hold that a
 * pushed room state reaches the log before what follows it. That this hook
 * calls it is held by no test. The screen's state reaches the log a render
 * later, so a `send` can name the room the log has just left; the log keeps
 * that line as carried. The screen's room is dispatched only when its id,
 * reader or lineage changes, which the log's handling of a refusal relies on
 * (`messageLog.ts`).
 * The rules of the log are `messageLog.ts`'s; whether a text goes, and as
 * what, is `sendChoice.ts`'s.
 *
 * The room's polls state, when the screen hands it in, is dispatched each time
 * it changes or the screen's room changes, after the room action, so each
 * poll that opens in the room adds its marker line (`messageLog.ts`).
 *
 * In the web build the log is kept in the tab after each change and given
 * back after a reload, at the first room state, when it names the same room
 * and reader (`keptConversation.ts`); on a phone nothing is kept.
 *
 * Lifecycle: both subscriptions end when the screen unmounts, and no answer to
 * a send changes the log after that.
 */

import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import type { PollsState, RoomState } from "@proximity/shared/protocol";
import {
  keptLogWrite,
  readKeptLog,
  restoringLogReducer,
  startRestoring,
} from "../lib/keptConversation";
import { screenRoomAction, type LogEntry } from "../lib/messageLog";
// DIAG(web-session): `keptCopyOf`
import { keptCopyOf, type KeptCopy } from "../lib/sessionTrace";
import { TAB_KEEPS, TAB_KEYS, readTabChecked, writeTab } from "../lib/tabStore";
import { log as rootLog } from "../lib/log";
import { makeToken } from "../lib/random";
import { followRoomPushes } from "../lib/roomPushes";
import { chooseSend } from "../lib/sendChoice";
import { useAppServices } from "./appServices";
// DIAG(web-session)
import { useConversationTrace } from "./useConversationTrace";

const log = rootLog.child({ module: "roomMessages" });

/** The current room's messages, and the way to send one to it, for the room state the screen holds. */
export function useRoomMessages(
  roomState: RoomState | null,
  polls: PollsState | null = null,
): {
  readonly entries: readonly LogEntry[];
  /**
   * Sends `text` to the current room, showing it at once as pending, or as
   * refused when it is too long to send. Returns whether it took the text:
   * `false`, doing nothing, with no room, no usable connection or nothing to
   * send.
   */
  readonly send: (text: string) => boolean;
} {
  const { client } = useAppServices();
  const [start] = useState(() => {
    const read = readTabChecked(TAB_KEYS.messageLog);
    const kept = readKeptLog(read.text);
    // DIAG(web-session): what the tab held, for the session record.
    const keptCopy: KeptCopy = keptCopyOf(read, kept !== null);
    return { kept, keptCopy };
  });
  const [restoring, dispatch] = useReducer(
    restoringLogReducer,
    start.kept,
    startRestoring,
  );
  const messageLog = restoring.log;
  // DIAG(web-session)
  useConversationTrace(restoring, start.keptCopy);
  const isMounted = useRef(true);
  const action = screenRoomAction(roomState);
  const { roomId, you } = action;
  const lineage = action.mergedFrom.join(" ");

  // Kept after each change once the first room state has decided the kept
  // log, where the tab keeps; a log with no room removes what is kept.
  useEffect(() => {
    const write = keptLogWrite(restoring, TAB_KEEPS);
    if (write !== null) {
      writeTab(TAB_KEYS.messageLog, write.text);
    }
  }, [restoring]);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  // Told again only when the room id, the reader's key or the lineage changes,
  // not on every reply; never on a change of nickname alone, since a room
  // action for the same room marks refused lines as carried.
  useEffect(() => {
    dispatch(action);
  }, [roomId, you, lineage]);

  // After the room action above, so the log is in the screen's room when its polls arrive.
  useEffect(() => {
    if (polls !== null) {
      dispatch({ type: "polls", state: polls });
    }
  }, [polls, roomId, lineage]);

  useEffect(() => {
    if (client === null) {
      return undefined;
    }
    return followRoomPushes(client, dispatch);
  }, [client]);

  const send = useCallback(
    (text: string) => {
      const choice = chooseSend({
        text,
        roomId,
        connectionState: client === null ? null : client.snapshot().state,
      });
      if (
        client === null ||
        roomId === null ||
        choice === "unavailable" ||
        choice === "empty"
      ) {
        return false;
      }
      const token = makeToken();
      dispatch({ type: "sent", roomId, token, text });
      if (choice === "tooLong") {
        dispatch({ type: "refused", token, code: "TOO_LONG" });
        return true;
      }
      void client
        .request("message:send", { roomId, text, token })
        .then((outcome) => {
          if (!isMounted.current) {
            return;
          }
          if (!outcome.isDelivered) {
            dispatch({ type: "notDelivered", token });
          } else if (outcome.reply.ok) {
            dispatch({ type: "accepted", token });
          } else {
            log.debug("message refused", { code: outcome.reply.code });
            dispatch({ type: "refused", token, code: outcome.reply.code });
          }
        });
      return true;
    },
    [client, roomId],
  );

  return { entries: messageLog.entries, send };
}
