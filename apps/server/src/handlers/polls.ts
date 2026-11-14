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
import {
  handle,
  type FeatureFactory,
  type FeatureStart,
  type RequestHandler,
} from "../feature.ts";
import type { MemberMove, Rooms } from "../featureRooms.ts";
import {
  STARTING_POLL_CONFIG,
  checkPollConfig,
  type PollConfig,
} from "../polls/pollConfig.ts";
import {
  closeRefusal,
  createRefusal,
  tidyDraft,
  voteRefusal,
  type PollDraft,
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

/** What the requests and the listener share: the store, its timers and the sends. */
interface PollsCore {
  readonly settings: PollConfig;
  readonly store: PollStore;
  stateFor(roomId: string, reader: string): PollsState;
  tellMember(roomId: string, memberKey: string): void;
  /** Sends the room's polls to each of its members now, and drops a push that was waiting. */
  tellRoom(roomId: string): void;
  /** Tells the room within `count_delay`, once for every change in that time. */
  tellRoomSoon(roomId: string): void;
  /** Opens a poll with its closing timer and tells the room; returns its id. */
  openPoll(roomId: string, creator: string, draft: PollDraft): string;
  /** Closes an open poll and tells its room the final count once; does nothing when it is not open. */
  closePoll(pollId: string): void;
  /** Drops a room's polls and their timers, telling nobody (rule 8). */
  dropRoom(roomId: string): void;
  readonly log: FeatureStart["log"];
}

function createCore(start: FeatureStart, rooms: Rooms): PollsCore {
  const { clock, scheduler } = start;
  const settings = start.config.polls ?? STARTING_POLL_CONFIG;
  checkPollConfig(settings);
  const log = start.log.child({ feature: "polls" });
  const { countDelayMs, ...told } = settings;
  const limits = { ...told };
  const startMs = clock.now();
  const store = new PollStore();
  const closings = new Map<string, Cancel>();
  const pending = new Map<string, Cancel>();
  let counter = 0;

  const stop = (timers: Map<string, Cancel>, key: string) => {
    timers.get(key)?.();
    timers.delete(key);
  };

  const core: PollsCore = {
    settings,
    store,
    log,
    stateFor: (roomId, reader) => ({
      roomId,
      polls: store.openIn(roomId).map((poll) => pollFor(poll, reader)),
      limits,
    }),
    tellMember(roomId, memberKey) {
      rooms.sendToMember(
        memberKey,
        "poll:changed",
        core.stateFor(roomId, memberKey),
      );
    },
    tellRoom(roomId) {
      stop(pending, roomId);
      for (const member of rooms.room(roomId)?.members ?? []) {
        core.tellMember(roomId, member.memberKey);
      }
    },
    tellRoomSoon(roomId) {
      if (pending.has(roomId)) {
        return;
      }
      const cancel = scheduler.after(countDelayMs, () => {
        pending.delete(roomId);
        core.tellRoom(roomId);
        return Promise.resolve();
      });
      pending.set(roomId, cancel);
    },
    openPoll(roomId, creator, draft) {
      counter += 1;
      const pollId = `${String(startMs)}-${String(counter)}`;
      store.open(roomId, {
        pollId,
        order: counter,
        question: draft.question,
        answers: draft.answers,
        creator,
        closesAtMs: clock.now() + settings.pollLengthMs,
        votes: new Map(),
      });
      const cancel = scheduler.after(settings.pollLengthMs, () => {
        core.closePoll(pollId);
        return Promise.resolve();
      });
      closings.set(pollId, cancel);
      log.debug("poll opened", {
        roomId,
        pollId,
        answerCount: draft.answers.length,
      });
      core.tellRoom(roomId);
      return pollId;
    },
    closePoll(pollId) {
      const closed = store.close(pollId);
      stop(closings, pollId);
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
      core.tellRoom(roomId);
    },
    dropRoom(roomId) {
      for (const poll of store.drop(roomId)) {
        stop(closings, poll.pollId);
        log.debug("poll ended with its room", { roomId, pollId: poll.pollId });
      }
      stop(pending, roomId);
    },
  };
  return core;
}

/** Follows every calculation: carries or drops an ended room's polls, removes a leaver's votes, and tells a newcomer. */
function followRooms(core: PollsCore, rooms: Rooms): void {
  rooms.listen("polls", {
    roomsChanged({ moves, ended }) {
      const toldWhole = new Set<string>();
      for (const { roomId } of ended) {
        const into = carriedInto(roomId, moves);
        if (into !== null && core.store.carry(roomId, into)) {
          core.log.debug("polls carried into a merged room", { roomId, into });
          toldWhole.add(into);
        }
        core.dropRoom(roomId);
      }
      for (const { memberKey, from } of moves) {
        if (from !== null && core.store.removeVotesOf(from, memberKey)) {
          core.tellRoomSoon(from);
        }
      }
      for (const roomId of toldWhole) {
        core.tellRoom(roomId);
      }
      for (const { memberKey, to } of moves) {
        if (to !== null && !toldWhole.has(to)) {
          core.tellMember(to, memberKey);
        }
      }
    },
  });
}

/** The feature's four requests. */
function pollRequests(core: PollsCore, rooms: Rooms): RequestHandler[] {
  const { store } = core;
  return [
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
        config: core.settings,
      });
      if (code !== null) {
        return { ok: false, code };
      }
      const pollId = core.openPoll(roomId, asker.memberKey, draft);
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
        core.tellMember(roomId, asker.memberKey);
        core.tellRoomSoon(roomId);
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
      core.closePoll(pollId);
      return { ok: true, data: {} };
    }),
    handle(pollState, (context, { roomId }) => {
      const asker = rooms.askerIn(context.userId, roomId);
      return asker === null
        ? { ok: false, code: "WRONG_ROOM" }
        : { ok: true, data: core.stateFor(roomId, asker.memberKey) };
    }),
  ];
}

/** Lets the members of a room ask it a question, vote, and see the counts. */
export const pollsFeature: FeatureFactory = (start) => {
  const { rooms } = start;
  const core = createCore(start, rooms);
  followRooms(core, rooms);
  return { name: "polls", requests: pollRequests(core, rooms) };
};
