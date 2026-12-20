/**
 * Shout (`docs/specs/012-shout.md`): a member's short text, told to their own
 * room with their name and to every room near them with none, and for a few
 * minutes to whoever joins one of those rooms.
 *
 * It follows the rooms through `start.rooms` alone, which says only which
 * rooms are near a member, never a position. Which rooms a shout reaches is
 * decided once, as it is sent. A reader who has silenced the sender is told
 * nothing of it, in whichever room they are.
 *
 * With no `shout` in the config the server takes no shouts: `shout:state`
 * says so, `shout:send` is refused `OFF`, and nothing is ever pushed.
 *
 * Owns: wiring the store, the timers and the sends together, and what is
 * wrong with a shout's text.
 * Delegates: the waits, the limits and who has heard what, to `shoutStore.ts`.
 * Invariants: nothing tells the sender, or the log, how many rooms or people
 * a shout reached, and no text is ever logged.
 */

import { countCodePoints, holdsUnshownCharacter } from "@proximity/shared";
import {
  shoutSend,
  shoutState,
  type ShoutRefusalCode,
  type ShoutState,
} from "@proximity/shared/protocol";
import { STARTING_SHOUT_CONFIG } from "../config.ts";
import {
  handle,
  type FeatureFactory,
  type FeatureStart,
  type RequestHandler,
} from "../feature.ts";
import type { Rooms } from "../featureRooms.ts";
import { checkShoutConfig } from "../shout/shoutConfig.ts";
import { ShoutStore, type FreshShout } from "../shout/shoutStore.ts";

/** What the requests and the listener share. */
interface ShoutCore {
  readonly isOn: boolean;
  readonly store: ShoutStore;
  /** What the member may do in the room. */
  stateFor(roomId: string, memberKey: string): ShoutState;
  /** Tells the member so. */
  tellState(roomId: string, memberKey: string): void;
  /** Tells one member of `roomId` the shout, unless they have heard it or have silenced its sender. */
  tell(shout: FreshShout, roomId: string, memberKey: string): void;
}

/** The first fault of a shout's text, already trimmed; `null` when it may go out. */
function faultOf(text: string, maxLength: number): ShoutRefusalCode | null {
  if (text === "") {
    return "EMPTY";
  }
  if (countCodePoints(text) > maxLength) {
    return "TOO_LONG";
  }
  return holdsUnshownCharacter(text) ? "UNSHOWN_CHARACTER" : null;
}

function createCore(start: FeatureStart, rooms: Rooms): ShoutCore {
  const settings = start.config.shout ?? STARTING_SHOUT_CONFIG;
  checkShoutConfig(settings);
  const isOn = start.config.shout !== undefined;
  const store = new ShoutStore(settings);
  const core: ShoutCore = {
    isOn,
    store,
    stateFor: (roomId, memberKey) => ({
      roomId,
      isOn,
      maxLength: settings.maxLength,
      radiusM: settings.radiusM,
      cooldownMs: settings.cooldownMs,
      nextAtMs: store.nextAtMs(memberKey, start.clock.now()),
    }),
    tellState(roomId, memberKey) {
      rooms.sendToMember(
        memberKey,
        "shout:changed",
        core.stateFor(roomId, memberKey),
      );
    },
    tell(shout, roomId, memberKey) {
      if (shout.heardBy.has(memberKey)) {
        return;
      }
      shout.heardBy.add(memberKey);
      if (rooms.hasSilenced(memberKey, shout.sender)) {
        return;
      }
      rooms.sendToMember(memberKey, "shout:heard", {
        id: shout.id,
        sentAtMs: shout.sentAtMs,
        roomId,
        text: shout.text,
        from:
          roomId === shout.homeRoomId
            ? { memberKey: shout.sender, nickname: shout.nickname }
            : null,
      });
    },
  };
  return core;
}

/** Takes a shout, tells every room it reaches, and starts its sender's wait. */
function sendRequest(
  core: ShoutCore,
  rooms: Rooms,
  start: FeatureStart,
): RequestHandler {
  const { store } = core;
  const { maxLength, radiusM } = start.config.shout ?? STARTING_SHOUT_CONFIG;
  const log = start.log.child({ feature: "shout" });
  const startMs = start.clock.now();
  let nextNumber = 1;
  return handle(shoutSend, ({ userId, clock }, { roomId, text: written }) => {
    if (!core.isOn) {
      return { ok: false, code: "OFF" };
    }
    const asker = rooms.askerIn(userId, roomId);
    const sender = asker?.room.members.find(
      ({ memberKey }) => memberKey === asker.memberKey,
    );
    if (sender === undefined) {
      return { ok: false, code: "WRONG_ROOM" };
    }
    const text = written.trim();
    const fault = faultOf(text, maxLength);
    if (fault !== null) {
      return { ok: false, code: fault };
    }
    const { memberKey, nickname } = sender;
    const sentAtMs = clock.now();
    if (store.nextAtMs(memberKey, sentAtMs) !== null) {
      return { ok: false, code: "TOO_SOON" };
    }
    const others = rooms
      .roomsNear(memberKey, radiusM)
      .filter((id) => id !== roomId && store.admit(id, sentAtMs));
    const shout: FreshShout = {
      id: `${String(startMs)}-${String(nextNumber++)}`,
      sentAtMs,
      text,
      sender: memberKey,
      nickname,
      homeRoomId: roomId,
      roomIds: new Set([roomId, ...others]),
      heardBy: new Set(),
    };
    store.add(shout);
    for (const reachedId of shout.roomIds) {
      for (const member of rooms.room(reachedId)?.members ?? []) {
        core.tell(shout, reachedId, member.memberKey);
      }
    }
    core.tellState(roomId, memberKey);
    log.debug("shout sent", { roomId });
    return { ok: true, data: {} };
  });
}

/** Lets a member be heard by every room near them, once in a while. */
export const shoutFeature: FeatureFactory = (start) => {
  const { rooms, clock, scheduler } = start;
  const core = createCore(start, rooms);
  const { store } = core;
  rooms.listen("shout", {
    roomsChanged({ atMs, moves, ended }) {
      for (const { roomId } of ended) {
        store.roomEnded(roomId);
      }
      for (const { memberKey, to } of core.isOn ? moves : []) {
        if (to !== null) {
          core.tellState(to, memberKey);
          for (const shout of store.freshIn(to, atMs)) {
            core.tell(shout, to, memberKey);
          }
        }
      }
    },
  });
  const { lifeMs } = start.config.shout ?? STARTING_SHOUT_CONFIG;
  scheduler.every(lifeMs, () => {
    store.forgetExpired(clock.now());
    return Promise.resolve();
  });
  return {
    name: "shout",
    requests: [
      handle(shoutState, ({ userId }, { roomId }) => {
        const asker = rooms.askerIn(userId, roomId);
        return asker === null
          ? { ok: false, code: "WRONG_ROOM" }
          : { ok: true, data: core.stateFor(roomId, asker.memberKey) };
      }),
      sendRequest(core, rooms, start),
    ],
  };
};
