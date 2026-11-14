/**
 * What the rooms feature keeps in memory for one server: the newest report of
 * each user who is eligible or has reported since the last calculation, each
 * user's member key, the room step's state, and each member's nickname in
 * their room.
 *
 * It holds no rule about rooms. Who is eligible, live, held or told is the
 * room step's (`@proximity/shared`'s `advanceRooms`); this only keeps what it
 * needs between calls, and the ids and nicknames the server gives out.
 * Nicknames are given and released from each calculation's changes, before
 * its state is kept, and are current at every moment: a state built now shows
 * the members and liveness of the last calculation and the nicknames of now.
 *
 * Owns: the reports, the member keys and their numbers, the step's state, and
 * the counters for member keys, report sequences and message ids.
 * Delegates: nicknames, to `nicknameStore.ts`.
 * Lifecycle: one per server, made by the rooms feature's factory. Everything is
 * lost when the server stops (rule 16). A user's report is forgotten at the
 * first calculation at which they are not eligible; their member key is kept
 * for the life of the server.
 */

import {
  initialRoomState,
  type Position,
  type RoomReport,
  type RoomStepState,
  type UserRoomChange,
} from "@proximity/shared";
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
  private readonly memberKeys = new Map<string, MemberKey>();
  private nextMemberNumber = 1;
  private nextReportSequence = 0;
  private nextMessageNumber = 1;
  private state: RoomStepState = initialRoomState();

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
      this.memberKeys.set(userId, { key: `m${String(number)}`, number });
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

  /** The room step's state after the last calculation. */
  stepState(): RoomStepState {
    return this.state;
  }

  /**
   * Keeps the room step's state after a calculation, once the nicknames of its
   * `changes` are given and released, and forgets the reports of everyone not
   * eligible at it. When naming throws, nothing is kept.
   */
  setStepState(state: RoomStepState, changes: readonly UserRoomChange[]): void {
    this.nicknames.applyChanges(
      changes,
      new Set(state.rooms.map((room) => room.id)),
    );
    this.state = state;
    for (const userId of [...this.reports.keys()]) {
      if (!state.eligibleIds.has(userId)) {
        this.reports.delete(userId);
      }
    }
  }

  /** A new message id, `<serverStartMs>-<counter>`, never given before by this server. */
  takeMessageId(): string {
    return `${String(this.serverStartMs)}-${String(this.nextMessageNumber++)}`;
  }
}
