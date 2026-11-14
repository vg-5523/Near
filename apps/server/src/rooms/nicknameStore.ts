/**
 * The nicknames the server gives the members of each room: two words, an
 * adjective and an animal, never given twice in one room, and new in every
 * room a member enters (spec 004, rules 1, 2, 3 and 5).
 *
 * A nickname belongs to a member and a room. It is given when the member
 * enters the room and released when they leave it; a released nickname is never
 * given again in that room, so no later member of the same conversation can
 * be taken for an earlier one. A member may ask for another up to
 * `NICKNAME_CHANGES_PER_ROOM` times in one room, counted for as long as the room
 * lasts, so leaving and returning gives no more. When a room ends, everything
 * kept for it goes.
 *
 * Owns: each member's nickname, and per room every nickname ever given in it
 * and each member's count of changes.
 * Delegates: the words, to `nicknameWords.ts`; drawing, to the `Random` it is
 * handed.
 * Invariants: a calculation's naming is applied whole or not at all, so a
 * failure leaves every nickname as it was. Every user in a room after
 * `applyChanges` has a nickname in it, as long as every user in a room before
 * had one: the room view throws for a whole room when one member has none.
 */

import type { UserRoomChange } from "@proximity/shared";
import type { Random } from "../random.ts";
import { ADJECTIVES, ANIMALS } from "./nicknameWords.ts";

/** What is kept per room: every nickname ever given in it, and each member's count of changes. */
interface RoomNames {
  readonly given: Set<string>;
  readonly changes: Map<string, number>;
}

/** A member's nickname, and the room it was given in. */
interface Named {
  readonly roomId: string;
  readonly nickname: string;
}

/** A nickname could not be made: the random source drew a number outside its bound, or the store lost what it keeps for a room. Never expected. */
export class NicknameError extends Error {
  override name = "NicknameError";
}

/** How nicknames are made. */
export interface NicknameSettings {
  readonly random: Random;
  /** `NICKNAME_TRIES`: how many pairs are drawn before a number is added. */
  readonly tries: number;
}

/** A whole number from 0 to `bound - 1`, drawn from `random`; throws when it draws anything else. */
function draw(random: Random, bound: number): number {
  const drawn = random.below(bound);
  if (!Number.isInteger(drawn) || drawn < 0 || drawn >= bound) {
    throw new NicknameError("The random source drew outside its bound.");
  }
  return drawn;
}

/** The word at `index` of `words`; throws when there is none, which a drawn index within the list's length always has. */
function wordAt(words: readonly string[], index: number): string {
  const word = words[index];
  if (word === undefined) {
    throw new NicknameError("A drawn index has no word.");
  }
  return word;
}

function drawPair(random: Random): string {
  const adjective = wordAt(ADJECTIVES, draw(random, ADJECTIVES.length));
  const animal = wordAt(ANIMALS, draw(random, ANIMALS.length));
  return `${adjective} ${animal}`;
}

/**
 * A nickname for which `isTaken` is false: a pair drawn up to `tries` times,
 * and when every pair drawn is taken, the last of them with the lowest number
 * from 2 that makes it one not taken.
 */
function makeNickname(
  settings: NicknameSettings,
  isTaken: (nickname: string) => boolean,
): string {
  let pair = drawPair(settings.random);
  for (let tried = 1; tried < settings.tries && isTaken(pair); tried += 1) {
    pair = drawPair(settings.random);
  }
  if (!isTaken(pair)) {
    return pair;
  }
  for (let number = 2; ; number += 1) {
    const numbered = `${pair} ${String(number)}`;
    if (!isTaken(numbered)) {
      return numbered;
    }
  }
}

function copyOf(names: RoomNames | undefined): RoomNames {
  return {
    given: new Set(names?.given),
    changes: new Map(names?.changes),
  };
}

/** The nicknames of every room. */
export class NicknameStore {
  private readonly rooms = new Map<string, RoomNames>();
  private named = new Map<string, Named>();
  private readonly settings: NicknameSettings;

  constructor(settings: NicknameSettings) {
    this.settings = settings;
  }

  /** The user's nickname in their room. Returns `null` for a user with none, as a user with no room has. */
  nicknameOf(userId: string): string | null {
    return this.named.get(userId)?.nickname ?? null;
  }

  /** How many times the user has asked for another nickname in the room `roomId`; 0 in a room with nothing kept. */
  changesOf(userId: string, roomId: string): number {
    return this.rooms.get(roomId)?.changes.get(userId) ?? 0;
  }

  /**
   * Gives and releases nicknames for one calculation, from its changes alone:
   * releases the nickname of every user who left a room or entered another,
   * then gives one to each user who entered a room, in the order of
   * `changes`, and forgets every room not in `roomIds`, the rooms after it.
   * A user who moves directly from one room to another at this calculation is
   * never given the nickname they held in the room they left. Nothing else
   * keeps it from them: one who asks for another after a move, or who enters
   * another room at a later calculation than the one at which they left, can
   * draw it again. On a return to the same room, that room's record of every
   * nickname given in it keeps it away.
   *
   * Nothing changes if it throws.
   */
  applyChanges(
    changes: readonly UserRoomChange[],
    roomIds: ReadonlySet<string>,
  ): void {
    // A room ends only when its members leave it, so with nobody entering or
    // leaving there is nothing to give, release or forget.
    if (changes.every(({ change }) => change.kind === "members")) {
      return;
    }
    const named = new Map(this.named);
    const touched = new Map<string, RoomNames>();
    for (const { userId, change } of changes) {
      if (change.kind !== "members") {
        named.delete(userId);
      }
    }
    for (const { userId, change } of changes) {
      if (change.kind !== "entered" && change.kind !== "merged") {
        continue;
      }
      let names = touched.get(change.roomId);
      if (names === undefined) {
        names = copyOf(this.rooms.get(change.roomId));
        touched.set(change.roomId, names);
      }
      const given = names.given;
      const released = this.named.get(userId)?.nickname ?? null;
      const nickname = makeNickname(
        this.settings,
        (candidate) => given.has(candidate) || candidate === released,
      );
      given.add(nickname);
      named.set(userId, { roomId: change.roomId, nickname });
    }
    this.named = named;
    for (const [roomId, names] of touched) {
      this.rooms.set(roomId, names);
    }
    for (const roomId of [...this.rooms.keys()]) {
      if (!roomIds.has(roomId)) {
        this.rooms.delete(roomId);
      }
    }
  }

  /**
   * Gives the user another nickname in their room, made as at entry, and
   * counts the change. Returns `null`, and changes nothing, for a user with no
   * nickname.
   *
   * @throws NicknameError when nothing is kept for the user's room, which a
   *   room with a named member always has.
   */
  giveAnother(userId: string): string | null {
    const current = this.named.get(userId);
    if (current === undefined) {
      return null;
    }
    const names = this.rooms.get(current.roomId);
    if (names === undefined) {
      throw new NicknameError("A named member's room has nothing kept.");
    }
    const nickname = makeNickname(this.settings, (candidate) =>
      names.given.has(candidate),
    );
    names.given.add(nickname);
    names.changes.set(userId, (names.changes.get(userId) ?? 0) + 1);
    this.named.set(userId, { roomId: current.roomId, nickname });
    return nickname;
  }
}
