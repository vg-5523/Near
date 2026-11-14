/**
 * What the rooms feature keeps in memory for one server: each user's newest
 * report and nickname, each user's member key, and the room step's state.
 *
 * It holds no rule. Who is eligible, live, held or told is the room step's
 * (`@proximity/shared`'s `advanceRooms`); this only keeps what it needs between
 * calls, and the ids the server gives out.
 *
 * Owns: the reports, nicknames and member keys, the step's state, and the
 * counters for member keys, report sequences and message ids.
 * Lifecycle: one per server, made by the rooms feature's factory. Everything is
 * lost when the server stops (rule 16).
 */

import {
  initialRoomState,
  type Position,
  type RoomReport,
  type RoomStepState,
} from "@proximity/shared";

/** The rooms feature's memory. */
export class RoomStore {
  private readonly reports = new Map<string, RoomReport>();
  private readonly nicknames = new Map<string, string>();
  private readonly memberKeys = new Map<string, string>();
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
      this.memberKeys.set(userId, `m${String(this.nextMemberNumber++)}`);
    }
  }

  /** The newest report of every user, one each. */
  newestReports(): readonly RoomReport[] {
    return [...this.reports.values()];
  }

  /** The user's member key. Returns `null` for a user who has never reported. */
  memberKeyOf(userId: string): string | null {
    return this.memberKeys.get(userId) ?? null;
  }

  /** The nickname in the user's newest report. Returns `null` for a user who has never reported. */
  nicknameOf(userId: string): string | null {
    return this.nicknames.get(userId) ?? null;
  }

  /** The room step's state after the last calculation. */
  stepState(): RoomStepState {
    return this.state;
  }

  /** Keeps the room step's state after a calculation. */
  setStepState(state: RoomStepState): void {
    this.state = state;
  }

  /** A new message id, `<serverStartMs>-<counter>`, never given before by this server. */
  takeMessageId(): string {
    return `${String(this.serverStartMs)}-${String(this.nextMessageNumber++)}`;
  }
}
