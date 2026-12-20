/**
 * Reactions (`docs/specs/015-reactions.md`): one emoji of each member's on a
 * message or a voice memo, told to whoever was there for it.
 *
 * It learns of a message through `start.rooms`: its id and its room, never its
 * text. Who was there is who the room listed as the message was delivered.
 *
 * Owns: wiring the store and the sends together.
 * Delegates: what is kept and the limit, to `reactionStore.ts`; what one emoji
 * is, to `emoji.ts`.
 * Invariant: nobody is told of a reaction on a message they were not there
 * for, and one about such a message is refused as if there were none.
 */

import { reactionSet, reactionState } from "@proximity/shared/protocol";
import { handle, type FeatureFactory } from "../feature.ts";
import { isOneEmoji } from "../reactions/emoji.ts";
import {
  REACTION_SETTINGS,
  ReactionStore,
} from "../reactions/reactionStore.ts";

/** Lets a member react to what was sent in their room. */
export const reactionsFeature: FeatureFactory = ({
  rooms,
  clock,
  scheduler,
}) => {
  const store = new ReactionStore();
  rooms.listen("reactions", {
    messageDelivered({ roomId, id }) {
      store.delivered(roomId, id, rooms.room(roomId)?.members ?? []);
    },
    roomsChanged({ ended }) {
      for (const { roomId, into } of ended) {
        store.roomEnded(roomId, into[0] ?? null);
      }
    },
  });
  scheduler.every(REACTION_SETTINGS.windowMs, () => {
    store.forgetExpired(clock.now());
    return Promise.resolve();
  });
  return {
    name: "reactions",
    requests: [
      handle(reactionState, ({ userId }, { roomId }) => {
        const asker = rooms.askerIn(userId, roomId);
        return asker === null
          ? { ok: false, code: "WRONG_ROOM" }
          : {
              ok: true,
              data: {
                roomId,
                messages: store.seenBy(roomId, asker.memberKey),
              },
            };
      }),
      handle(reactionSet, ({ userId }, { roomId, messageId, emoji }) => {
        const asker = rooms.askerIn(userId, roomId);
        if (asker === null) {
          return { ok: false, code: "WRONG_ROOM" };
        }
        const { memberKey, room } = asker;
        if (!store.has(roomId, messageId, memberKey)) {
          return { ok: false, code: "NO_SUCH_MESSAGE" };
        }
        if (emoji !== null && !isOneEmoji(emoji)) {
          return { ok: false, code: "NOT_EMOJI" };
        }
        const nowMs = clock.now();
        if (store.isTooFast(memberKey, nowMs)) {
          return { ok: false, code: "TOO_FAST" };
        }
        const change = store.set(
          { roomId, messageId, memberKey, emoji },
          nowMs,
        );
        if (change !== null) {
          const here = new Set(room.members.map((member) => member.memberKey));
          for (const reader of change.audience) {
            if (here.has(reader)) {
              rooms.sendToMember(reader, "reaction:changed", {
                roomId,
                messageId,
                reactions: change.reactions,
              });
            }
          }
        }
        return { ok: true, data: {} };
      }),
    ],
  };
};
