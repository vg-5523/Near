/**
 * Light up (`docs/specs/018-light-up.md`): a member asks their room, and the
 * phones of everyone who says yes are lit in one colour for a little while.
 *
 * With `isLightOn` not true in the config no room lights up: `light:state`
 * says so, `light:ask` is refused `OFF`, and nothing is ever pushed.
 *
 * Owns: whom a light is told, its colour, and the timer that puts it out.
 * Delegates: how a light goes from asked to lit to out, to `lightStore.ts`.
 * Invariant: nobody, and no log, is told who said yes; a member is told of
 * their own yes and of how many.
 */

import {
  LIGHT_COLOURS,
  lightAnswer,
  lightAsk,
  lightState,
  type LightState,
} from "@proximity/shared/protocol";
import type { Cancel } from "../clock.ts";
import { handle, type FeatureFactory, type FeatureStart } from "../feature.ts";
import { LightStore } from "../light/lightStore.ts";

/** What the requests and the listener share. */
interface LightCore {
  readonly isOn: boolean;
  readonly store: LightStore;
  stateFor(roomId: string, memberKey: string): LightState;
  /** Tells everyone in the room how its light stands, and sets or stops the timer that ends it. */
  changed(roomId: string): void;
}

function createCore(start: FeatureStart): LightCore {
  const { rooms, clock, scheduler } = start;
  const isOn = start.config.isLightOn === true;
  const store = new LightStore();
  const timers = new Map<string, Cancel>();
  const core: LightCore = {
    isOn,
    store,
    stateFor: (roomId, memberKey) =>
      store.stateFor(roomId, memberKey, isOn, clock.now()),
    changed(roomId) {
      timers.get(roomId)?.();
      timers.delete(roomId);
      const light = store.lightIn(roomId);
      if (light !== null) {
        timers.set(
          roomId,
          scheduler.after(Math.max(0, light.endsAtMs - clock.now()), () => {
            if (store.expire(roomId, light.id, clock.now())) {
              core.changed(roomId);
            }
            return Promise.resolve();
          }),
        );
      }
      for (const { memberKey } of rooms.room(roomId)?.members ?? []) {
        rooms.sendToMember(
          memberKey,
          "light:changed",
          core.stateFor(roomId, memberKey),
        );
      }
    },
  };
  return core;
}

/** Lets the people of a room find each other by the colour of their phones. */
export const lightFeature: FeatureFactory = (start) => {
  const { rooms, clock, random } = start;
  const core = createCore(start);
  const { store } = core;
  const startMs = clock.now();
  let nextNumber = 1;
  rooms.listen("light", {
    roomsChanged({ atMs, moves, ended }) {
      if (!core.isOn) {
        return;
      }
      for (const { memberKey, from } of moves) {
        if (from !== null && store.answer(from, memberKey, false, atMs)) {
          core.changed(from);
        }
      }
      for (const { roomId } of ended) {
        store.roomEnded(roomId);
        core.changed(roomId);
      }
      for (const { memberKey, to } of moves) {
        if (to !== null) {
          rooms.sendToMember(
            memberKey,
            "light:changed",
            core.stateFor(to, memberKey),
          );
        }
      }
    },
  });
  return {
    name: "light",
    requests: [
      handle(lightState, ({ userId }, { roomId }) => {
        const asker = rooms.askerIn(userId, roomId);
        return asker === null
          ? { ok: false, code: "WRONG_ROOM" }
          : { ok: true, data: core.stateFor(roomId, asker.memberKey) };
      }),
      handle(lightAsk, ({ userId }, { roomId }) => {
        if (!core.isOn) {
          return { ok: false, code: "OFF" };
        }
        const asker = rooms.askerIn(userId, roomId);
        const from = asker?.room.members.find(
          ({ memberKey }) => memberKey === asker.memberKey,
        );
        if (from === undefined) {
          return { ok: false, code: "WRONG_ROOM" };
        }
        if (store.lightIn(roomId) !== null) {
          return { ok: false, code: "ALREADY_ASKED" };
        }
        const nowMs = clock.now();
        if (store.nextAtMs(roomId, nowMs) !== null) {
          return { ok: false, code: "TOO_SOON" };
        }
        store.ask(
          roomId,
          {
            id: `${String(startMs)}-${String(nextNumber++)}`,
            from: { memberKey: from.memberKey, nickname: from.nickname },
            colour: random.below(LIGHT_COLOURS),
          },
          nowMs,
        );
        core.changed(roomId);
        return { ok: true, data: {} };
      }),
      handle(lightAnswer, ({ userId }, { roomId, lightId, isYes }) => {
        const asker = rooms.askerIn(userId, roomId);
        if (asker === null) {
          return { ok: false, code: "WRONG_ROOM" };
        }
        if (store.lightIn(roomId)?.id !== lightId) {
          return { ok: false, code: "ENDED" };
        }
        if (store.answer(roomId, asker.memberKey, isYes, clock.now())) {
          core.changed(roomId);
        }
        return { ok: true, data: {} };
      }),
    ],
  };
};
