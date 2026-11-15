/**
 * What the rooms feature keeps in memory for one server: the newest report of
 * each user who is eligible or has reported since the last calculation, each
 * user's member key, the room step's state, each member's nickname in their
 * room, and the positions the last calculation used.
 *
 * It holds no rule about rooms. Who is eligible, live, held or told is the
 * room step's (`@proximity/shared`'s `advanceRooms`); this only keeps what it
 * needs between calls, and the ids and nicknames the server gives out.
 * Nicknames are given and released from each calculation's changes, before
 * its state is kept, and are current at every moment: a state built now shows
 * the members and liveness of the last calculation and the nicknames of now.
 *
 * Owns: the reports, the member keys and their numbers, the step's state, the
 * positions the last calculation used, each user's lineage of rooms merged
 * out of (`mergedFromOf`), and the counters for member keys,
 * report sequences and message ids.
 * Delegates: nicknames, to `nicknameStore.ts`.
 * Lifecycle: one per server, made by the rooms feature's factory. Everything is
 * lost when the server stops (rule 16). A user's report is forgotten at the
 * first calculation at which they are not eligible. Their member key is kept
 * while they have a report or a hold, or a room they have been a member of
 * still exists, and is forgotten after the first calculation at which none
 * holds (`forgetUnusedMemberKeys`). A key is the same in every room where it
 * could be compared with itself: a room that still exists can only be one
 * they were in, and a room that has ended is shown to nobody again. Should
 * they report later, they are given a new key, never one given before, so
 * nobody can be taken for them. Without that, every id that ever reported
 * would keep a key for the life of the server.
 */

import {
  initialRoomState,
  type Position,
  type RoomReport,
  type RoomStepState,
  type UserRoomChange,
} from "@proximity/shared";
import { MAX_MERGED_FROM } from "@proximity/shared/protocol";
import { NicknameStore, type NicknameSettings } from "./nicknameStore.ts";

/** A user's member key, and the number that orders it among the others. */
export interface MemberKey {
  readonly key: string;
  readonly number: number;
}

/** The rooms feature's memory. */
export class RoomStore {
  private readonly reports = new Map<string, RoomReport>();
  private readonly nicknames: NicknameStore;
  private calculatedPositions: ReadonlyMap<string, Position> = new Map();
  private readonly memberKeys = new Map<string, MemberKey>();
  private readonly userIdsByKey = new Map<string, string>();
  private nextMemberNumber = 1;
  private nextReportSequence = 0;
  private nextMessageNumber = 1;
  private state: RoomStepState = initialRoomState();
  private readonly mergedFrom = new Map<string, readonly string[]>();
  /** For each user, the rooms they have been a member of that still exist; a user with none has no entry. */
  private readonly roomsOfUser = new Map<string, Set<string>>();

  /** The server's start time, which begins every room id and message id. */
  readonly serverStartMs: number;

  constructor(serverStartMs: number, naming: NicknameSettings) {
    this.serverStartMs = serverStartMs;
    this.nicknames = new NicknameStore(naming);
  }

  /** Keeps a user's newest report, and gives them a member key the first time. */
  setReport(userId: string, position: Position, receivedAtMs: number): void {
    this.reports.set(userId, {
      userId,
      position,
      receivedAtMs,
      sequence: this.nextReportSequence++,
    });
    if (!this.memberKeys.has(userId)) {
      const number = this.nextMemberNumber++;
      const key = `m${String(number)}`;
      this.memberKeys.set(userId, { key, number });
      this.userIdsByKey.set(key, userId);
    }
  }

  /** The newest report of every user kept, one each. */
  newestReports(): readonly RoomReport[] {
    return [...this.reports.values()];
  }

  /** The user's member key. Returns `null` for a user who has never reported. */
  memberKeyOf(userId: string): MemberKey | null {
    return this.memberKeys.get(userId) ?? null;
  }

  /** The user id behind a member key. Returns `null` for a key the server has given nobody. */
  userIdOf(memberKey: string): string | null {
    return this.userIdsByKey.get(memberKey) ?? null;
  }

  /** The user's nickname in their room, as it is now. Returns `null` for a user with no room. */
  nicknameOf(userId: string): string | null {
    return this.nicknames.nicknameOf(userId);
  }

  /** How many times the user has asked for another nickname in the room `roomId`. */
  nicknameChangesOf(userId: string, roomId: string): number {
    return this.nicknames.changesOf(userId, roomId);
  }

  /** Gives the user another nickname in their room. Returns `null`, and changes nothing, for a user with no room. */
  giveAnotherNickname(userId: string): string | null {
    return this.nicknames.giveAnother(userId);
  }

  /**
   * The user's position as the last calculation used it. Returns `null` for a
   * user who was not eligible then. A report since does not change it.
   */
  calculatedPositionOf(userId: string): Position | null {
    return this.calculatedPositions.get(userId) ?? null;
  }

  /** The room step's state after the last calculation. */
  stepState(): RoomStepState {
    return this.state;
  }

  /**
   * Keeps the room step's state after a calculation, once the nicknames of its
   * `changes` are given and released, forgets the reports of everyone not
   * eligible at it, and takes the positions of the reports left. When naming
   * throws, nothing is kept.
   */
  setStepState(state: RoomStepState, changes: readonly UserRoomChange[]): void {
    this.nicknames.applyChanges(
      changes,
      new Set(state.rooms.map((room) => room.id)),
    );
    this.state = state;
    this.keepLineage(changes);
    this.keepRoomsOfUsers(state);
    for (const userId of [...this.reports.keys()]) {
      if (!state.eligibleIds.has(userId)) {
        this.reports.delete(userId);
      }
    }
    this.keepCalculatedPositions();
  }

  /**
   * The rooms the user was merged out of, oldest first, since they last
   * entered a room any other way: at most the newest `MAX_MERGED_FROM`, so
   * that every room state built from it passes its schema.
   */
  mergedFromOf(userId: string): readonly string[] {
    return this.mergedFrom.get(userId) ?? [];
  }

  /** Follows each user's lineage through a calculation's changes: a merge adds the room left, any other change of room starts it again. */
  private keepLineage(changes: readonly UserRoomChange[]): void {
    for (const { userId, change } of changes) {
      if (change.kind === "merged") {
        this.mergedFrom.set(
          userId,
          Object.freeze(
            [...this.mergedFromOf(userId), change.fromRoomId].slice(
              -MAX_MERGED_FROM,
            ),
          ),
        );
      } else if (change.kind !== "members") {
        this.mergedFrom.delete(userId);
      }
    }
  }

  /** Adds every member of every room to that room's users, and drops each room that has ended. */
  private keepRoomsOfUsers(state: RoomStepState): void {
    const live = new Set<string>();
    for (const room of state.rooms) {
      live.add(room.id);
      for (const userId of room.memberIds) {
        const rooms = this.roomsOfUser.get(userId) ?? new Set<string>();
        rooms.add(room.id);
        this.roomsOfUser.set(userId, rooms);
      }
    }
    for (const [userId, rooms] of this.roomsOfUser) {
      for (const roomId of rooms) {
        if (!live.has(roomId)) {
          rooms.delete(roomId);
        }
      }
      if (rooms.size === 0) {
        this.roomsOfUser.delete(userId);
      }
    }
  }

  /**
   * Forgets the member key of every user with no report, no hold, and no room
   * they have been a member of that still exists, and returns how many it
   * forgot. The rooms feature calls it once every listener has been told of
   * the calculation, since a move out of a room that ended at it is told by
   * the mover's key.
   */
  forgetUnusedMemberKeys(): number {
    let forgotten = 0;
    for (const [userId, memberKey] of this.memberKeys) {
      if (
        this.reports.has(userId) ||
        this.state.holds.has(userId) ||
        this.roomsOfUser.has(userId)
      ) {
        continue;
      }
      this.memberKeys.delete(userId);
      this.userIdsByKey.delete(memberKey.key);
      this.mergedFrom.delete(userId);
      forgotten += 1;
    }
    return forgotten;
  }

  /** How many member keys are kept now. */
  get memberKeyCount(): number {
    return this.memberKeys.size;
  }

  /** Takes the position of every report kept, which after a calculation are the ones it used. */
  private keepCalculatedPositions(): void {
    this.calculatedPositions = new Map(
      [...this.reports].map(([userId, report]) => [userId, report.position]),
    );
  }

  /** A new message id, `<serverStartMs>-<counter>`, never given before by this server. */
  takeMessageId(): string {
    return `${String(this.serverStartMs)}-${String(this.nextMessageNumber++)}`;
  }
}
