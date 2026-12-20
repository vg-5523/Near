/**
 * The light each room is asked for or has on (`docs/specs/018-light-up.md`).
 *
 * A light is asked for, waits for a second yes, is lit for `litMs` and goes
 * out. It goes out early when fewer than `MIN_LIT` are left, so that nobody's
 * phone is ever lit alone; one nobody else said yes to lapses after `waitMs`.
 * Times are handed in; who calls `expire` at `endsAtMs` is the handler.
 *
 * Owns: each room's light, who has said yes to it, the light before it, and
 * when each room was last asked.
 */

import { MIN_LIT, type LightState } from "@proximity/shared/protocol";

/** How long each part of a light takes. */
export interface LightSettings {
  /** How long a question stands with nobody else saying yes. */
  readonly waitMs: number;
  /** How long the phones stay lit. */
  readonly litMs: number;
  /** How long a room waits between two questions, from one to the next. */
  readonly restMs: number;
}

/** The spec's values. */
export const LIGHT_SETTINGS: LightSettings = Object.freeze({
  waitMs: 60_000,
  litMs: 60_000,
  restMs: 10 * 60_000,
});

/** Who asked, as the room knows them. */
interface From {
  readonly memberKey: string;
  readonly nickname: string;
}

/** A light that is asked for or on. */
export interface RoomLight {
  readonly id: string;
  readonly from: From;
  readonly colour: number;
  readonly yes: Set<string>;
  isLit: boolean;
  endsAtMs: number;
  /** The most who were lit at once. */
  most: number;
}

/** One server's lights. */
export class LightStore {
  readonly #settings: LightSettings;
  readonly #lights = new Map<string, RoomLight>();
  readonly #last = new Map<string, { id: string; most: number }>();
  readonly #askedAtMs = new Map<string, number>();

  constructor(settings: LightSettings = LIGHT_SETTINGS) {
    this.#settings = settings;
  }

  /** The room's light; `null` when none is asked for or on. */
  lightIn(roomId: string): RoomLight | null {
    return this.#lights.get(roomId) ?? null;
  }

  /** When the room may be asked again; `null` when it may at `nowMs`. */
  nextAtMs(roomId: string, nowMs: number): number | null {
    const asked = this.#askedAtMs.get(roomId);
    return asked === undefined || nowMs - asked >= this.#settings.restMs
      ? null
      : asked + this.#settings.restMs;
  }

  /** Asks the room, whose light must be `null` and whose wait over; the asker has said yes. */
  ask(
    roomId: string,
    asked: {
      readonly id: string;
      readonly from: From;
      readonly colour: number;
    },
    nowMs: number,
  ): void {
    this.#askedAtMs.set(roomId, nowMs);
    this.#lights.set(roomId, {
      ...asked,
      yes: new Set([asked.from.memberKey]),
      isLit: false,
      endsAtMs: nowMs + this.#settings.waitMs,
      most: 0,
    });
  }

  /** Records the member's answer to the room's light. Returns whether anything changed. */
  answer(
    roomId: string,
    memberKey: string,
    isYes: boolean,
    nowMs: number,
  ): boolean {
    const light = this.#lights.get(roomId);
    if (light === undefined || light.yes.has(memberKey) === isYes) {
      return false;
    }
    if (isYes) {
      light.yes.add(memberKey);
      if (!light.isLit && light.yes.size >= MIN_LIT) {
        light.isLit = true;
        light.endsAtMs = nowMs + this.#settings.litMs;
      }
      light.most = Math.max(light.most, light.yes.size);
      return true;
    }
    light.yes.delete(memberKey);
    if (light.yes.size < (light.isLit ? MIN_LIT : 1)) {
      this.#end(roomId, light);
    }
    return true;
  }

  /** Puts out the room's light `lightId` when its time is over. Returns whether it did. */
  expire(roomId: string, lightId: string, nowMs: number): boolean {
    const light = this.#lights.get(roomId);
    if (light?.id !== lightId || nowMs < light.endsAtMs) {
      return false;
    }
    this.#end(roomId, light);
    return true;
  }

  /** Forgets everything about a room that ended. */
  roomEnded(roomId: string): void {
    this.#lights.delete(roomId);
    this.#last.delete(roomId);
    this.#askedAtMs.delete(roomId);
  }

  /** How the room's light stands for one member. */
  stateFor(
    roomId: string,
    memberKey: string,
    isOn: boolean,
    nowMs: number,
  ): LightState {
    const light = this.#lights.get(roomId);
    return {
      roomId,
      isOn,
      light:
        light === undefined
          ? null
          : {
              id: light.id,
              from: light.from,
              colour: light.yes.has(memberKey) ? light.colour : null,
              isLit: light.isLit,
              count: light.yes.size,
              isYours: light.yes.has(memberKey),
              endsAtMs: light.endsAtMs,
            },
      last: this.#last.get(roomId) ?? null,
      nextAtMs: this.nextAtMs(roomId, nowMs),
      litMs: this.#settings.litMs,
    };
  }

  #end(roomId: string, { id, most }: RoomLight): void {
    this.#lights.delete(roomId);
    this.#last.set(roomId, { id, most });
  }
}
