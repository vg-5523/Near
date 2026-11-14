/**
 * Room polls (`docs/specs/005-room-polls.md`): a member opens a poll in their
 * room, members vote and change their vote, every member is told the counts
 * as they change, and the poll closes after `poll_length` or when its creator
 * closes it.
 *
 * It follows the rooms through `start.rooms` alone. A poll lives in one room:
 * when that room ends and every member it had at that calculation went into
 * one same room, its polls move there with their votes (rule 7, default h);
 * any other end drops them, and nobody is told a final count (rule 8). A
 * member who leaves a room loses their votes on its polls (rule 5); a creator
 * who leaves leaves their poll open (rule 9).
 *
 * Telling: each reader is sent the room's polls whole, with their own answer
 * only, so a room push is one send per member. A poll opening, closing or
 * arriving with a merge is told to the room at once. A changed count is told
 * to the voter at once and to the room within `count_delay`, one push for
 * every vote and leave in that time (default l). A member entering a room is
 * sent its polls, empty or not, right behind their room state, which also
 * tells their app the limits.
 *
 * Owns: wiring the store, the rules, the timers and the sends together.
 * Delegates: who may do what, to `pollRules.ts`; what is kept, to
 * `pollStore.ts`.
 * Invariants: a poll's question and answers are never logged; only room ids,
 * poll ids and counts are.
 */

import {
  pollClose,
  pollCreate,
  pollState,
  pollVote,
  type ClosedPoll,
  type PollsState,
} from "@proximity/shared/protocol";
import type { Cancel } from "../clock.ts";
import { handle, type FeatureFactory } from "../feature.ts";
import type { MemberMove } from "../featureRooms.ts";
import { STARTING_POLL_CONFIG, checkPollConfig } from "../polls/pollConfig.ts";
import {
  closeRefusal,
  createRefusal,
  tidyDraft,
  voteRefusal,
} from "../polls/pollRules.ts";
import { PollStore, countsOf, pollFor } from "../polls/pollStore.ts";

/**
 * The room an ended room's polls carry on in: the one room every member who
 * left it at this calculation entered. `null` when any of them entered
 * another room or none.
 */
function carriedInto(
  roomId: string,
  moves: readonly MemberMove[],
): string | null {
  const leaving = moves.filter((move) => move.from === roomId);
  const into = leaving[0]?.to ?? null;
  return into !== null && leaving.every((move) => move.to === into)
    ? into
    : null;
}

/** Lets the members of a room ask it a question, vote, and see the counts. */
export const pollsFeature: FeatureFactory = ({
  config,
  clock,
  log: rootLog,
  rooms,
  scheduler,
}) => {
  const settings = config.polls ?? STARTING_POLL_CONFIG;
  checkPollConfig(settings);
  const log = rootLog.child({ feature: "polls" });
  const limits = {
    maxOptions: settings.maxOptions,
    maxOpenPolls: settings.maxOpenPolls,
    questionMax: settings.questionMax,
    answerMax: settings.answerMax,
    pollLengthMs: settings.pollLengthMs,
  };
  const startMs = clock.now();
  const store = new PollStore();
  const closings = new Map<string, Cancel>();
  const pending = new Map<string, Cancel>();
  let counter = 0;

  function stateFor(roomId: string, reader: string): PollsState {
    return {
      roomId,
      polls: store.openIn(roomId).map((poll) => pollFor(poll, reader)),
      limits,
    };
  }

  function tellMember(roomId: string, memberKey: string): void {
    rooms.sendToMember(memberKey, "poll:changed", stateFor(roomId, memberKey));
  }

  /** Sends the room's polls to each of its members now, and drops a push that was waiting. */
  function tellRoom(roomId: string): void {
    pending.get(roomId)?.();
    pending.delete(roomId);
    for (const member of rooms.room(roomId)?.members ?? []) {
      tellMember(roomId, member.memberKey);
    }
  }

  /** Tells the room within `count_delay`, once for every change in that time. */
  function tellRoomSoon(roomId: string): void {
    if (pending.has(roomId)) {
      return;
    }
    const stop = scheduler.after(settings.countDelayMs, () => {
      pending.delete(roomId);
      tellRoom(roomId);
      return Promise.resolve();
    });
    pending.set(roomId, stop);
  }

  /** Closes an open poll and tells its room the final count once; does nothing when it is not open. */
  function closePoll(pollId: string): void {
    const closed = store.close(pollId);
    closings.get(pollId)?.();
    closings.delete(pollId);
    if (closed === null) {
      return;
    }
    const { roomId, poll } = closed;
    const final: ClosedPoll = {
      roomId,
      pollId,
      question: poll.question,
      answers: countsOf(poll),
      creator: poll.creator,
      closedAtMs: clock.now(),
    };
    log.debug("poll closed", { roomId, pollId, votes: poll.votes.size });
    rooms.sendToRoom(roomId, "poll:closed", final);
    tellRoom(roomId);
  }

  /** Drops a room's polls and their timers, telling nobody (rule 8). */
  function dropRoom(roomId: string): void {
    for (const poll of store.drop(roomId)) {
      closings.get(poll.pollId)?.();
      closings.delete(poll.pollId);
      log.debug("poll ended with its room", { roomId, pollId: poll.pollId });
    }
    pending.get(roomId)?.();
    pending.delete(roomId);
  }

  rooms.listen("polls", {
    roomsChanged({ moves, ended }) {
      const toldWhole = new Set<string>();
      for (const { roomId } of ended) {
        const into = carriedInto(roomId, moves);
        if (into !== null && store.carry(roomId, into)) {
          log.debug("polls carried into a merged room", { roomId, into });
          toldWhole.add(into);
        }
        dropRoom(roomId);
      }
      for (const { memberKey, from } of moves) {
        if (from !== null && store.removeVotesOf(from, memberKey)) {
          tellRoomSoon(from);
        }
      }
      for (const roomId of toldWhole) {
        tellRoom(roomId);
      }
      for (const { memberKey, to } of moves) {
        if (to !== null && !toldWhole.has(to)) {
          tellMember(to, memberKey);
        }
      }
    },
  });

  return {
    name: "polls",
    requests: [
      handle(pollCreate, (context, { roomId, question, answers }) => {
        const asker = rooms.askerIn(context.userId, roomId);
        if (asker === null) {
          return { ok: false, code: "WRONG_ROOM" };
        }
        const draft = tidyDraft(question, answers);
        const code = createRefusal({
          open: store.openIn(roomId),
          memberKey: asker.memberKey,
          draft,
          config: settings,
        });
        if (code !== null) {
          return { ok: false, code };
        }
        counter += 1;
        const pollId = `${String(startMs)}-${String(counter)}`;
        store.open(roomId, {
          pollId,
          order: counter,
          question: draft.question,
          answers: draft.answers,
          creator: asker.memberKey,
          closesAtMs: clock.now() + settings.pollLengthMs,
          votes: new Map(),
        });
        closings.set(
          pollId,
          scheduler.after(settings.pollLengthMs, () => {
            closePoll(pollId);
            return Promise.resolve();
          }),
        );
        log.debug("poll opened", {
          roomId,
          pollId,
          answerCount: draft.answers.length,
        });
        tellRoom(roomId);
        return { ok: true, data: { pollId } };
      }),
      handle(pollVote, (context, { roomId, pollId, answer }) => {
        const asker = rooms.askerIn(context.userId, roomId);
        if (asker === null) {
          return { ok: false, code: "WRONG_ROOM" };
        }
        const poll = store.find(roomId, pollId);
        const code = voteRefusal(poll, answer);
        if (code !== null || poll === null) {
          return { ok: false, code: code ?? "CLOSED" };
        }
        if (store.vote(poll, asker.memberKey, answer)) {
          tellMember(roomId, asker.memberKey);
          tellRoomSoon(roomId);
        }
        return { ok: true, data: {} };
      }),
      handle(pollClose, (context, { roomId, pollId }) => {
        const asker = rooms.askerIn(context.userId, roomId);
        if (asker === null) {
          return { ok: false, code: "WRONG_ROOM" };
        }
        const code = closeRefusal(store.find(roomId, pollId), asker.memberKey);
        if (code !== null) {
          return { ok: false, code };
        }
        closePoll(pollId);
        return { ok: true, data: {} };
      }),
      handle(pollState, (context, { roomId }) => {
        const asker = rooms.askerIn(context.userId, roomId);
        return asker === null
          ? { ok: false, code: "WRONG_ROOM" }
          : { ok: true, data: stateFor(roomId, asker.memberKey) };
      }),
    ],
  };
};
