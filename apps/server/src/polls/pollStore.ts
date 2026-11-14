/**
 * The open polls of every room, and each poll's votes, kept by member key
 * (`docs/specs/005-room-polls.md`).
 *
 * A poll is in one room at a time: a merge moves it whole, with its votes,
 * from the room that ended into the one its members went to (rule 7), and
 * nothing ever copies it. Nothing of a closed poll is kept (default d).
 *
 * Owns: each room's open polls, oldest first, and each poll's votes.
 * Invariants: every room in the store holds at least one open poll; a poll id
 * is in exactly one room, the one `roomOfPoll` names; a member key has at
 * most one vote per poll.
 */

import type { OpenPoll, PollAnswer } from "@proximity/shared/protocol";

/** An open poll as the server keeps it. */
export interface Poll {
  readonly pollId: string;
  /** The order polls were opened in, across the server: oldest first in a room. */
  readonly order: number;
  readonly question: string;
  readonly answers: readonly string[];
  /** The member key of its creator. */
  readonly creator: string;
  readonly closesAtMs: number;
  /** Each voter's answer, as an index into `answers`, by member key. */
  readonly votes: Map<string, number>;
}

/** The open polls of every room. */
export class PollStore {
  private readonly byRoom = new Map<string, Poll[]>();
  private readonly roomOfPoll = new Map<string, string>();

  /** The open polls of the room, oldest first; empty when it has none. */
  openIn(roomId: string): readonly Poll[] {
    return this.byRoom.get(roomId) ?? [];
  }

  /** The open poll with this id in this room; `null` when there is none, closed or in another room. */
  find(roomId: string, pollId: string): Poll | null {
    return this.openIn(roomId).find((poll) => poll.pollId === pollId) ?? null;
  }

  /** Adds an open poll to a room. */
  open(roomId: string, poll: Poll): void {
    this.byRoom.set(roomId, [...this.openIn(roomId), poll]);
    this.roomOfPoll.set(poll.pollId, roomId);
  }

  /** Sets a member's vote. Returns whether anything changed. */
  vote(poll: Poll, memberKey: string, answer: number): boolean {
    if (poll.votes.get(memberKey) === answer) {
      return false;
    }
    poll.votes.set(memberKey, answer);
    return true;
  }

  /** Removes an open poll, wherever it now is, and returns it with its room; `null` when it is not open. */
  close(
    pollId: string,
  ): { readonly roomId: string; readonly poll: Poll } | null {
    const roomId = this.roomOfPoll.get(pollId);
    const poll = roomId === undefined ? null : this.find(roomId, pollId);
    if (roomId === undefined || poll === null) {
      return null;
    }
    const left = this.openIn(roomId).filter((each) => each !== poll);
    if (left.length === 0) {
      this.byRoom.delete(roomId);
    } else {
      this.byRoom.set(roomId, left);
    }
    this.roomOfPoll.delete(pollId);
    return { roomId, poll };
  }

  /** Removes a member's votes on every open poll of the room (rule 5). Returns whether any was removed. */
  removeVotesOf(roomId: string, memberKey: string): boolean {
    let isRemoved = false;
    for (const poll of this.openIn(roomId)) {
      isRemoved = poll.votes.delete(memberKey) || isRemoved;
    }
    return isRemoved;
  }

  /** Moves every open poll of a room, with its votes, into another, oldest first, and notes their new room (rule 7). Returns whether any moved. */
  carry(fromRoomId: string, intoRoomId: string): boolean {
    const moving = this.openIn(fromRoomId);
    if (moving.length === 0) {
      return false;
    }
    this.byRoom.delete(fromRoomId);
    const joined = [...this.openIn(intoRoomId), ...moving].sort(
      (a, b) => a.order - b.order,
    );
    this.byRoom.set(intoRoomId, joined);
    for (const poll of moving) {
      this.roomOfPoll.set(poll.pollId, intoRoomId);
    }
    return true;
  }

  /** Removes every open poll of a room and returns them (rule 8). */
  drop(roomId: string): readonly Poll[] {
    const dropped = this.openIn(roomId);
    this.byRoom.delete(roomId);
    for (const poll of dropped) {
      this.roomOfPoll.delete(poll.pollId);
    }
    return dropped;
  }
}

/** Each answer of a poll with how many votes it has now. */
export function countsOf(poll: Poll): readonly PollAnswer[] {
  const counts = poll.answers.map(() => 0);
  for (const answer of poll.votes.values()) {
    counts[answer] = (counts[answer] ?? 0) + 1;
  }
  return poll.answers.map((text, i) => ({ text, count: counts[i] ?? 0 }));
}

/**
 * The polls as each reader is told them, counted once for every reader:
 * counts only, and the reader's own answer.
 */
export function pollsForReaders(
  polls: readonly Poll[],
): (reader: string) => readonly OpenPoll[] {
  const counted = polls.map((poll) => ({ poll, answers: countsOf(poll) }));
  return (reader) =>
    counted.map(({ poll, answers }) => ({
      pollId: poll.pollId,
      question: poll.question,
      answers,
      creator: poll.creator,
      closesAtMs: poll.closesAtMs,
      yourAnswer: poll.votes.get(reader) ?? null,
    }));
}
