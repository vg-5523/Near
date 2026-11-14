/**
 * The messages of the room the user is in, and sending a new one, for the chat
 * screen (`docs/specs/002-core-loop.md`, rules 10 to 14).
 *
 * The log follows the room state the screen holds, and also every pushed
 * `room:state` the moment it arrives, so that a message for a new room that
 * comes right after its room state is not dropped while the screen catches up.
 * Both go through `roomAction`, so the room id and the reader's member key
 * reach the log together.
 *
 * The pushed room state is dispatched by the listener here, not left to the
 * screen, whose state reaches the log a render later. No test holds the
 * listener: with it removed every test passes. Without it, a message for the
 * new room right behind its room state is dropped, and a waiting line meets
 * its refusal before the change instead of after, which the log carries all
 * the same. The same gap means a `send` can name the room the log has just
 * left; the log keeps that line as carried.
 * The rules of the log are `messageLog.ts`'s; whether a text goes, and as
 * what, is `sendChoice.ts`'s.
 *
 * Lifecycle: both subscriptions end when the screen unmounts, and no answer to
 * a send changes the log after that.
 */

import { useCallback, useEffect, useReducer, useRef } from "react";
import type { RoomState } from "@proximity/shared/protocol";
import {
  EMPTY_MESSAGE_LOG,
  messageLogReducer,
  roomAction,
  type LogEntry,
} from "../lib/messageLog";
import { log as rootLog } from "../lib/log";
import { makeToken } from "../lib/random";
import { chooseSend } from "../lib/sendChoice";
import { useAppServices } from "./appServices";

const log = rootLog.child({ module: "roomMessages" });

/** The current room's messages, and the way to send one to it, for the room state the screen holds. */
export function useRoomMessages(roomState: RoomState | null): {
  readonly entries: readonly LogEntry[];
  /** Sends `text` to the current room, showing it at once as pending. Does nothing with no room or no usable connection. */
  readonly send: (text: string) => void;
} {
  const { client } = useAppServices();
  const [messageLog, dispatch] = useReducer(
    messageLogReducer,
    EMPTY_MESSAGE_LOG,
  );
  const isMounted = useRef(true);
  const { roomId, you } = roomAction(roomState);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  // Told again only when the room id or the reader's key changes, not on every reply.
  useEffect(() => {
    dispatch({ type: "room", roomId, you });
  }, [roomId, you]);

  useEffect(() => {
    if (client === null) {
      return undefined;
    }
    const stopRooms = client.on("room:state", (state) => {
      dispatch(roomAction(state));
    });
    const stopMessages = client.on("message:delivered", (message) => {
      dispatch({ type: "delivered", message });
    });
    return () => {
      stopRooms();
      stopMessages();
    };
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
        return;
      }
      const token = makeToken();
      dispatch({ type: "sent", roomId, token, text });
      if (choice === "tooLong") {
        dispatch({ type: "refused", token, code: "TOO_LONG" });
        return;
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
    },
    [client, roomId],
  );

  return { entries: messageLog.entries, send };
}
