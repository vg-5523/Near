/**
 * The rooms feature (`docs/specs/002-core-loop.md` and the room names spec):
 * it stores each report and answers with the user's room state, recalculates
 * the rooms on a fixed tick, names the members of each room, tells each
 * connected user whose room changed, delivers messages to the connected
 * members of a room, and gives a member another nickname when they ask.
 *
 * A calculation runs from the skip test to its last send without an `await`, so
 * no request is handled in the middle of one, and every room state it sends
 * goes out before any message that follows it. So does a change of nickname,
 * from its check to its reply, so two requests at once cannot both pass the
 * check. Every reply and every message is built from the last calculation's
 * rooms and liveness, with the nicknames as they are when it is built.
 *
 * Owns: wiring the store, the room step and the transport together, and
 * replacing the view whenever what it shows changes.
 * Delegates: every rule about rooms, to `advanceRooms` and `needsCalculation`
 * in `@proximity/shared`; refusals of a member's message, to `messageRefusal`,
 * and of a request for another nickname, to `nicknameRefusal`; nicknames, to
 * the store; what a phone sees, to `roomView.ts`.
 * Invariants: this feature logs room ids and counts only. The step's state and
 * its changes hold user ids as values and as keys, and the logger drops fields
 * by name only, so neither is ever logged. A nickname is never logged either.
 */

import {
  advanceRooms,
  needsCalculation,
  roomOfUser,
  type RoomRecord,
  type RoomStepInput,
} from "@proximity/shared";
import {
  messageSend,
  nicknameAnother,
  positionReport,
} from "@proximity/shared/protocol";
import { checkRoomConfig } from "../config.ts";
import { handle, type FeatureFactory } from "../feature.ts";
import { messageRefusal } from "../rooms/messageRefusal.ts";
import { nicknameRefusal } from "../rooms/nicknameRefusal.ts";
import { RoomStore } from "../rooms/roomStore.ts";
import { RoomViewError, createRoomView } from "../rooms/roomView.ts";

/** Answers `position:report`, `message:send` and `nickname:another`, and recalculates the rooms every `RECALC_INTERVAL`. */
export const roomsFeature: FeatureFactory = (start) => {
  const settings = start.config.rooms;
  checkRoomConfig(settings);
  const store = new RoomStore(start.clock.now(), {
    random: start.random,
    tries: settings.nicknameTries,
  });
  const log = start.log.child({ feature: "rooms" });
  let view = createRoomView(store, store.stepState());

  function recalculate(): void {
    const input: RoomStepInput = {
      nowMs: start.clock.now(),
      serverStartMs: store.serverStartMs,
      reports: store.newestReports(),
      settings,
    };
    const before = store.stepState();
    if (!needsCalculation(before, input)) {
      return;
    }
    const result = advanceRooms(before, input);
    store.setStepState(result.state, result.changes);
    view = createRoomView(store, result.state);
    let sent = 0;
    let failed = 0;
    for (const { userId, change } of result.changes) {
      if (!start.isConnected(userId)) {
        continue;
      }
      try {
        start.sendToUser(
          userId,
          "room:state",
          view.changedRoomState(userId, change),
        );
        sent += 1;
      } catch (error: unknown) {
        failed += 1;
        log.error("room state could not be sent", {
          roomId: change.kind === "left" ? null : change.roomId,
          error,
        });
      }
    }
    log.debug("rooms recalculated", {
      rooms: result.state.rooms.length,
      changes: result.changes.length,
      sent,
      failed,
    });
  }

  /** Sends every connected member of `room` their room state after a member's nickname changed, each with their own `you`. */
  function tellNicknameChanged(room: RoomRecord): void {
    const change = {
      kind: "members",
      roomId: room.id,
      arrivedIds: [],
      leftIds: [],
      roomsEndedInto: 0,
    } as const;
    let sent = 0;
    let failed = 0;
    for (const memberId of room.memberIds) {
      if (!start.isConnected(memberId)) {
        continue;
      }
      try {
        start.sendToUser(
          memberId,
          "room:state",
          view.changedRoomState(memberId, change),
        );
        sent += 1;
      } catch (error: unknown) {
        failed += 1;
        log.error("room state could not be sent", { roomId: room.id, error });
      }
    }
    log.debug("nickname changed", {
      roomId: room.id,
      members: room.memberIds.length,
      sent,
      failed,
    });
  }

  start.scheduler.every(settings.recalcIntervalMs, () => {
    recalculate();
    return Promise.resolve();
  });

  return {
    name: "rooms",
    requests: [
      handle(positionReport, (context, payload) => {
        store.setReport(context.userId, payload.position, context.clock.now());
        return {
          ok: true,
          data: view.plainRoomState(
            context.userId,
            roomOfUser(store.stepState(), context.userId),
            "reply",
          ),
        };
      }),
      handle(messageSend, (context, payload) => {
        const room = roomOfUser(store.stepState(), context.userId);
        if (room === null) {
          context.log.debug("message refused", { code: "NO_ROOM" });
          return { ok: false, code: "NO_ROOM" };
        }
        const code = messageRefusal({
          senderRoomId: room.id,
          roomId: payload.roomId,
          text: payload.text,
          maxLength: settings.maxMessageLength,
        });
        if (code !== null) {
          context.log.debug("message refused", { code });
          return { ok: false, code };
        }
        const memberKey = store.memberKeyOf(context.userId);
        const nickname = store.nicknameOf(context.userId);
        if (memberKey === null || nickname === null) {
          throw new RoomViewError(
            "A room member has no member key or nickname.",
          );
        }
        const delivered = {
          id: store.takeMessageId(),
          sentAtMs: context.clock.now(),
          roomId: room.id,
          memberKey: memberKey.key,
          nickname,
          text: payload.text,
          token: payload.token,
        };
        let failed = 0;
        for (const memberId of room.memberIds) {
          try {
            context.sendToUser(memberId, "message:delivered", delivered);
          } catch (error: unknown) {
            failed += 1;
            context.log.error("message could not be sent", {
              roomId: room.id,
              error,
            });
          }
        }
        context.log.debug("message delivered", {
          roomId: room.id,
          members: room.memberIds.length,
          failed,
        });
        return { ok: true, data: {} };
      }),
      handle(nicknameAnother, (context, payload) => {
        const room = roomOfUser(store.stepState(), context.userId);
        const code = nicknameRefusal({
          askerRoomId: room?.id ?? null,
          roomId: payload.roomId,
          changesMade:
            room === null
              ? 0
              : store.nicknameChangesOf(context.userId, room.id),
          changesAllowed: settings.nicknameChangesPerRoom,
        });
        if (code !== null) {
          context.log.debug("nickname change refused", { code });
          return { ok: false, code };
        }
        // nicknameRefusal answers NO_ROOM for a member with no room.
        if (
          room === null ||
          store.giveAnotherNickname(context.userId) === null
        ) {
          throw new RoomViewError("A room member has no nickname.");
        }
        view = createRoomView(store, store.stepState());
        tellNicknameChanged(room);
        return { ok: true, data: {} };
      }),
    ],
  };
};
