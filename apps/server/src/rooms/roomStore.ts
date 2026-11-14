/**
 * What the rooms feature keeps in memory for one server: the newest report and
 * nickname of each user who is eligible or has reported since the last
 * calculation, each user's member key, the room step's state, and the
 * nicknames and positions as they stood at that calculation.
 *
 * It holds no rule. Who is eligible, live, held or told is the room step's
 * (`@proximity/shared`'s `advanceRooms`); this only keeps what it needs between
 * calls, and the ids the server gives out.
 *
 * Owns: the reports and nicknames, the member keys and their numbers, the
 * step's state, the positions the last calculation used, and the counters
 * for member keys, report sequences and message ids.
 * Lifecycle: one per server, made by the rooms feature's factory. Everything is
 * lost when the server stops (rule 16). A user's report and nickname are
 * forgotten at the first calculation at which they are not eligible; their
 * member key is kept for the life of the server.
 */

import {
  initialRoomState,
  type Position,
  type RoomReport,
  type RoomStepState,
} from "@proximity/shared";

/** A user's member key, and the number that orders it among the others. */
export interface MemberKey {
  readonly key: string;
  readonly number: number;
}

/** The rooms feature's memory. */
export class RoomStore {
  private readonly reports = new Map<string, RoomReport>();
  private readonly nicknames = new Map<string, string>();
  private calculatedNicknames: ReadonlyMap<string, string> = new Map();
  private calculatedPositions: ReadonlyMap<string, Position> = new Map();
  private readonly memberKeys = new Map<string, MemberKey>();
  private nextMemberNumber = 1;
  private nextReportSequence = 0;
  private nextMessageNumber = 1;
  private state: RoomStepState = initialRoomState();

  /** The server's start time, which begins every room id and message id. */
  readonly serverStartMs: number;

  constructor(serverStartMs: number) {
    this.serverStartMs = serverStartMs;
  }

  /** Keeps a user's newest report and nickname, and gives them a member key the first time. */
  setReport(
    userId: string,
    position: Position,
    nickname: string,
    receivedAtMs: number,
  ): void {
    this.reports.set(userId, {
      userId,
      position,
      receivedAtMs,
      sequence: this.nextReportSequence++,
    });
    this.nicknames.set(userId, nickname);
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

  /**
   * The user's nickname as it stood at the last calculation. Returns `null`
   * for a user who was not eligible then.
   */
  nicknameOf(userId: string): string | null {
    return this.calculatedNicknames.get(userId) ?? null;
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
   * Keeps the room step's state after a calculation, takes the nicknames and
   * positions of the users eligible at it, and forgets the reports and
   * nicknames of everyone else.
   */
  setStepState(state: RoomStepState): void {
    this.state = state;
    for (const userId of [...this.reports.keys()]) {
      if (!state.eligibleIds.has(userId)) {
        this.reports.delete(userId);
        this.nicknames.delete(userId);
      }
    }
    this.calculatedNicknames = new Map(this.nicknames);
    this.keepCalculatedPositions();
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
