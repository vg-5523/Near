/**
 * The reactions on the messages the reader was there for, and reacting
 * (`docs/specs/015-reactions.md`).
 *
 * They are asked for at every connection and every room, and then followed.
 * Message ids are the server's own for as long as it runs, so a merge, which
 * moves messages into another room, changes nothing kept here.
 *
 * Owns: the book, and what the reader pressed and the server has not answered,
 * which is drawn as done until it does.
 */

import type { RoomState } from "@proximity/shared/protocol";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  changedReactions,
  NO_REACTIONS,
  reactionFaultOf,
  reactionOf,
  reactionsShown,
  toldReactions,
  withReaction,
  type ReactionBook,
} from "../lib/reactions";
import type { LifeNotice } from "../lib/roomLife";
import { useAppServices } from "./appServices";
import { useConnection } from "./useConnection";
import { useSilenced } from "./useSilenced";

/** What the reader pressed and waits for, by message: the emoji, or `null` for taking it back. */
type Wanted = ReadonlyMap<string, string | null>;

/** The room's reactions as the reader is shown them, and the press that changes theirs. */
export function useReactions(
  roomState: RoomState | null,
  tell: (notice: LifeNotice | null) => void,
): {
  readonly reactions: ReactionBook;
  readonly react: (messageId: string, emoji: string) => void;
} {
  const { client } = useAppServices();
  const isConnected = useConnection()?.state === "connected";
  const roomId = roomState?.room?.id ?? null;
  const you = roomState?.you ?? null;
  const [book, setBook] = useState<ReactionBook>(NO_REACTIONS);
  const [wanted, setWanted] = useState<Wanted>(() => new Map());
  // The last press on each message: an earlier one's answer ends nothing.
  const presses = useRef(new Map<string, number>());

  useEffect(
    () =>
      client?.on("reaction:changed", (change) => {
        setBook((was) => changedReactions(was, change));
      }),
    [client],
  );

  useEffect(() => {
    if (client === null || !isConnected || roomId === null) {
      return undefined;
    }
    let isCurrent = true;
    void client.request("reaction:state", { roomId }).then((outcome) => {
      if (isCurrent && outcome.isDelivered && outcome.reply.ok) {
        setBook(toldReactions(outcome.reply.data.messages));
      }
    });
    return () => {
      isCurrent = false;
    };
  }, [client, isConnected, roomId]);

  const pressed = useMemo(() => {
    if (you === null || wanted.size === 0) {
      return book;
    }
    const next = new Map(book);
    for (const [messageId, emoji] of wanted) {
      next.set(messageId, withReaction(next.get(messageId) ?? [], you, emoji));
    }
    return next;
  }, [book, wanted, you]);

  const silenced = useSilenced(roomState);
  const reactions = useMemo(
    () =>
      new Map(
        [...pressed].map(([messageId, all]) => [
          messageId,
          reactionsShown(all, silenced),
        ]),
      ),
    [pressed, silenced],
  );

  // The reactions as last drawn, read at a press.
  const now = useRef(pressed);
  now.current = pressed;
  const react = useCallback(
    (messageId: string, emoji: string) => {
      if (client === null || roomId === null || you === null || !isConnected) {
        tell("reaction.offline");
        return;
      }
      const isTakenBack =
        reactionOf(now.current.get(messageId) ?? [], you) === emoji;
      const next = isTakenBack ? null : emoji;
      const press = (presses.current.get(messageId) ?? 0) + 1;
      presses.current.set(messageId, press);
      setWanted((was) => new Map(was).set(messageId, next));
      tell(null);
      void client
        .request("reaction:set", { roomId, messageId, emoji: next })
        .then((outcome) => {
          if (presses.current.get(messageId) !== press) {
            return;
          }
          presses.current.delete(messageId);
          setWanted((was) => {
            const left = new Map(was);
            left.delete(messageId);
            return left;
          });
          tell(reactionFaultOf(outcome));
        });
    },
    [client, isConnected, roomId, you, tell],
  );
  return { reactions, react };
}
