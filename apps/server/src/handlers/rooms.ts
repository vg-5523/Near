/**
 * The rooms feature (`docs/specs/002-core-loop.md` and spec 004):
 * it stores each report and answers with the user's room state, recalculates
 * the rooms on a fixed tick, names the members of each room, tells each
 * connected user whose room changed, delivers messages to the connected
 * members of a room within each sender's send limit (spec 007), and gives a member another nickname when they ask.
 *
 * A person who pauses (spec 013) has their report forgotten at once, so they
 * are not eligible at the next calculation and leave their room there with no
 * hold, as someone whose time ran out does. Whom a member silences (spec 010)
 * is told to nobody but them.
 *
 * A calculation runs from the skip test to its last send without an `await`, so
 * no request is handled in the middle of one, and every room state it sends
 * goes out before any message that follows it. A change of nickname likewise
 * runs from its check to its reply without one (`nicknameChange.ts`). Every
 * reply and every message is built from the last calculation's
 * rooms and liveness, with the nicknames as they are when it is built.
 *
 * It offers every later feature the rooms (`featureRooms.ts`): a feature's
 * `roomsChanged` listeners are told after every room state of a calculation
 * that moved someone has been sent, and its `messageDelivered` listeners after
 * a delivery and before its reply.
 *
 * Owns: wiring the store, the room step and the transport together,
 * replacing the view whenever what it shows changes, and the even split's
 * seed: the config's, or drawn once from the server's `Random` as the
 * feature starts, `below(2 ** 32)`, and never sent or logged.
 * Delegates: every rule about rooms, to `advanceRooms` and `needsCalculation`
 * in `@proximity/shared`; a member's message, to `deliverMessage`, with
 * each sender's delivery times kept by `SendLimitStore`;
 * a request for another nickname, to `changeNickname`; nicknames, to the
 * store; what a phone sees, to `roomView.ts`; who moved, to `roomMoves`; the
 * offer and its listeners, to `roomsOffer.ts`.
 * Invariants: this feature logs room ids and counts only. The step's state and
 * its changes hold user ids as values and as keys, and the logger drops fields
 * by name only, so neither is ever logged. A nickname is never logged either.
 * A calculation that takes longer than `CALCULATION_BUDGET_MS`, by two
 * readings of the server's clock around it, is logged as a warning with its
 * duration and the number of reports it read.
 */

import {
  advanceRooms,
  needsCalculation,
  roomMoves,
  roomOfUser,
  type RoomStepInput,
} from "@proximity/shared";
import {
  memberSilence,
  messageSend,
  nicknameAnother,
  positionReport,
  roomPause,
} from "@proximity/shared/protocol";
import { checkRoomConfig } from "../config.ts";
import { handle, type FeatureFactory } from "../feature.ts";
import { deliverMessage } from "../rooms/messageDelivery.ts";
import { silenceMember } from "../rooms/memberSilence.ts";
import { changeNickname } from "../rooms/nicknameChange.ts";
import { RoomStore } from "../rooms/roomStore.ts";
import { createRoomView } from "../rooms/roomView.ts";
import { createRoomsOffer } from "../rooms/roomsOffer.ts";
import { SEND_LIMIT_FORGOT, SendLimitStore } from "../rooms/sendLimitStore.ts";

/** How many seeds the feature draws its even split's seed from when none is given. */
const EVEN_SPLIT_SEEDS = 2 ** 32;

/** The longest one calculation of the rooms may take before it is logged as slow. */
export const CALCULATION_BUDGET_MS = 250;

/** The warning a slow calculation is logged with. */
export const CALCULATION_SLOW = "rooms calculation slow";

/**
 * The fields of the warning for a calculation that took `durationMs` over
 * `userCount` reports. Returns `null` when it took `CALCULATION_BUDGET_MS` or
 * less.
 */
export function slowCalculation(
  durationMs: number,
  userCount: number,
): {
  readonly durationMs: number;
  readonly budgetMs: number;
  readonly users: number;
} | null {
  return durationMs > CALCULATION_BUDGET_MS
    ? { durationMs, budgetMs: CALCULATION_BUDGET_MS, users: userCount }
    : null;
}

/** Answers `position:report`, `room:pause`, `message:send`, `nickname:another` and `member:silence`, recalculates the rooms every `RECALC_INTERVAL`, and offers the rooms to every later feature. */
export const roomsFeature: FeatureFactory = (start) => {
  const settings = start.config.rooms;
  checkRoomConfig(settings);
  const store = new RoomStore(start.clock.now(), {
    random: start.random,
    tries: settings.nicknameTries,
  });
  const log = start.log.child({ feature: "rooms" });
  const sendLimit = new SendLimitStore(settings);
  const evenSplitSeed =
    settings.evenSplitSeed ?? start.random.below(EVEN_SPLIT_SEEDS);
  let view = createRoomView(store, store.stepState(), settings);
  const offer = createRoomsOffer({
    store,
    view: () => view,
    context: start,
    log: log.child({ module: "roomsOffer" }),
  });

  function recalculate(): void {
    const input: RoomStepInput = {
      nowMs: start.clock.now(),
      serverStartMs: store.serverStartMs,
      evenSplitSeed,
      reports: store.newestReports(),
      settings,
    };
    const before = store.stepState();
    if (!needsCalculation(before, input)) {
      return;
    }
    const calculatingFromMs = start.clock.now();
    const result = advanceRooms(before, input);
    const slow = slowCalculation(
      start.clock.now() - calculatingFromMs,
      input.reports.length,
    );
    if (slow !== null) {
      log.warn(CALCULATION_SLOW, slow);
    }
    store.setStepState(result.state, result.changes, input.nowMs);
    view = createRoomView(store, result.state, settings);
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
    if (result.changes.some(({ change }) => change.kind !== "members")) {
      offer.calculated(roomMoves(before, result.state), input.nowMs);
    }
    log.debug("rooms recalculated", {
      rooms: result.state.rooms.length,
      changes: result.changes.length,
      sent,
      failed,
    });
  }

  start.scheduler.every(settings.recalcIntervalMs, () => {
    const forgotten = sendLimit.forgetExpired(start.clock.now());
    if (forgotten > 0) {
      log.debug(SEND_LIMIT_FORGOT, { forgotten, kept: sendLimit.userCount });
    }
    recalculate();
    return Promise.resolve();
  });

  return {
    name: "rooms",
    rooms: offer.rooms,
    requests: [
      handle(positionReport, (context, payload) => {
        // A report the limits on clients refuse is answered as any other, and not stored.
        if (context.admitReport()) {
          store.setReport(
            context.userId,
            payload.position,
            context.clock.now(),
          );
        }
        return {
          ok: true,
          data: view.plainRoomState(
            context.userId,
            roomOfUser(store.stepState(), context.userId),
            "reply",
          ),
        };
      }),
      handle(roomPause, ({ userId }) => {
        store.forgetReport(userId);
        return { ok: true, data: {} };
      }),
      handle(memberSilence, (context, payload) =>
        silenceMember({ context, store, view, payload }),
      ),
      handle(messageSend, (context, payload) =>
        deliverMessage({
          context,
          store,
          sendLimit,
          maxLength: settings.maxMessageLength,
          payload,
          onDelivered: (notice) => {
            offer.delivered(notice);
          },
        }),
      ),
      handle(nicknameAnother, (context, payload) =>
        changeNickname({
          context,
          store,
          changesAllowed: settings.nicknameChangesPerRoom,
          roomId: payload.roomId,
          renewView: () => {
            view = createRoomView(store, store.stepState(), settings);
            return view;
          },
        }),
      ),
    ],
  };
};
