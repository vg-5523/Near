/**
 * The messages of the room the user is in, and sending a new one, for the chat
 * screen (`docs/specs/002-core-loop.md`, rules 10 to 14).
 *
 * The log follows the room id the screen holds, and also every pushed
 * `room:state` the moment it arrives, so that a message for a new room that
 * comes right after its room state is not dropped while the screen catches up.
 * The rules of the log are `messageLog.ts`'s. A text longer than the
 * protocol's transport bound is marked too long without being sent, since the
 * server could only refuse it as malformed. Nothing is sent while the
 * connection is replaced or stopped.
 *
 * Lifecycle: both subscriptions end when the screen unmounts, and no answer to
 * a send changes the log after that.
 */

import { useCallback, useEffect, useReducer, useRef } from "react";
import { countCodePoints } from "@proximity/shared";
import { MAX_TEXT_TRANSPORT_LENGTH } from "@proximity/shared/protocol";
import {
  EMPTY_MESSAGE_LOG,
  messageLogReducer,
  type LogEntry,
} from "../lib/messageLog";
import { log as rootLog } from "../lib/log";
import { makeToken } from "../lib/random";
import { useAppServices } from "./appServices";

const log = rootLog.child({ module: "roomMessages" });

/** The current room's messages, and the way to send one to it. */
export function useRoomMessages(roomId: string | null): {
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

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    dispatch({ type: "room", roomId });
  }, [roomId]);

  useEffect(() => {
    if (client === null) {
      return undefined;
    }
    const stopRooms = client.on("room:state", (state) => {
      dispatch({ type: "room", roomId: state.room?.id ?? null });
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
      if (client === null || roomId === null) {
        return;
      }
      const state = client.snapshot().state;
      if (state === "replaced" || state === "stopped") {
        return;
      }
      const token = makeToken();
      dispatch({ type: "sent", roomId, token, text });
      if (countCodePoints(text) > MAX_TEXT_TRANSPORT_LENGTH) {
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
