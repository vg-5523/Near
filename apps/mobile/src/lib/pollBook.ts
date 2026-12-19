/**
 * The room's polls as the room page shows them: each poll, open or closed,
 * with who asked and the reader's own answer; and what the Polls key at the
 * top is for.
 *
 * The key stands only when there is something for the reader: polls they have
 * not voted in, or, with none of those, the results of a poll they voted in
 * or asked that has closed since they last looked. The server tells the room
 * a closed poll's counts and not how each member voted, so the reader's last
 * answer to each poll is kept here from when it was open.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 *
 * Owns: which results are still to be seen, and what the key says.
 */

import type {
  ClosedPoll,
  OpenPoll,
  PollsState,
} from "@proximity/shared/protocol";
import type { WordHider } from "./cussFilter";
import { memberCue } from "./memberCue";
import type { SeenNicknames } from "./memberList";
import { pollAsShown } from "./polls";

/** What the page remembers of polls: the reader's answer to each they voted in, and the closed ones they have looked at. */
export interface PollMemory {
  readonly votes: ReadonlyMap<string, number>;
  readonly looked: ReadonlySet<string>;
}

/** Nothing remembered. */
export const NO_POLL_MEMORY: PollMemory = {
  votes: new Map(),
  looked: new Set(),
};

/** `memory` with the reader's answers as `state` tells them; `memory` itself when none is new. */
export function noteVotes(memory: PollMemory, state: PollsState): PollMemory {
  const votes = new Map(memory.votes);
  for (const { pollId, yourAnswer } of state.polls) {
    if (yourAnswer !== null) votes.set(pollId, yourAnswer);
  }
  const isSame =
    votes.size === memory.votes.size &&
    [...votes].every(([id, answer]) => memory.votes.get(id) === answer);
  return isSame ? memory : { ...memory, votes };
}

/** `memory` with every poll of `closings` looked at; `memory` itself when none is new. */
export function noteLooked(
  memory: PollMemory,
  closings: readonly ClosedPoll[],
): PollMemory {
  const fresh = closings.filter((poll) => !memory.looked.has(poll.pollId));
  return fresh.length === 0
    ? memory
    : {
        ...memory,
        looked: new Set([
          ...memory.looked,
          ...fresh.map((poll) => poll.pollId),
        ]),
      };
}

/** Who asked a poll. */
export interface PollAsker {
  /** The last name the reader saw them have in this room; `null` when never seen here. */
  readonly name: string | null;
  readonly figure: number;
  readonly isReader: boolean;
}

/** One poll, as the reader is shown it. */
export interface PollCard {
  readonly pollId: string;
  readonly question: string;
  readonly answers: OpenPoll["answers"];
  readonly total: number;
  readonly asker: PollAsker;
  /** The reader's answer, by its place; `null` when they have none. */
  readonly yourAnswer: number | null;
  /** When it closes, or closed, by the server's clock. */
  readonly endsAtMs: number;
  readonly isClosed: boolean;
}

/** What the Polls key at the top is for. */
export type PollCall =
  | { readonly kind: "vote"; readonly count: number }
  | { readonly kind: "results" };

/** The room's polls, sorted by what the page does with them. */
export interface PollBook {
  /** Whether the server has told which polls are open. */
  readonly isTold: boolean;
  readonly open: readonly PollCard[];
  /** Closed polls whose results the reader has still to see, oldest first. */
  readonly results: readonly PollCard[];
  /** The other closed polls the app still holds, the newest first. */
  readonly past: readonly PollCard[];
  /** `null` when there is nothing for the reader, and no key stands. */
  readonly call: PollCall | null;
}

/** No polls. */
export const NO_POLLS: PollBook = {
  isTold: false,
  open: [],
  results: [],
  past: [],
  call: null,
};

/** What the book is made from. */
export interface PollBookInputs {
  readonly state: PollsState | null;
  readonly closings: readonly ClosedPoll[];
  readonly memory: PollMemory;
  readonly roomId: string;
  /** The reader's member key. */
  readonly you: string | null;
  readonly seen: SeenNicknames;
  readonly hide: WordHider;
}

/** The room's polls, with what the key at the top is for. */
export function pollBook(inputs: PollBookInputs): PollBook {
  const { state, closings, memory, roomId, you, seen, hide } = inputs;
  const card = (
    poll: OpenPoll | ClosedPoll,
    ends: Pick<PollCard, "yourAnswer" | "endsAtMs" | "isClosed">,
  ): PollCard => {
    const { pollId, question, answers, creator } = pollAsShown(poll, hide);
    return {
      pollId,
      question,
      answers,
      total: answers.reduce((sum, answer) => sum + answer.count, 0),
      asker: {
        name: seen.roomId === roomId ? (seen.byKey.get(creator) ?? null) : null,
        figure: memberCue(roomId, creator),
        isReader: creator === you,
      },
      ...ends,
    };
  };
  const open = (state?.roomId === roomId ? state.polls : []).map((poll) =>
    card(poll, {
      yourAnswer: poll.yourAnswer,
      endsAtMs: poll.closesAtMs,
      isClosed: false,
    }),
  );
  const closed = closings
    .filter((poll) => poll.roomId === roomId)
    .map((poll) =>
      card(poll, {
        yourAnswer: memory.votes.get(poll.pollId) ?? null,
        endsAtMs: poll.closedAtMs,
        isClosed: true,
      }),
    );
  const isToSee = (poll: PollCard) =>
    !memory.looked.has(poll.pollId) &&
    (poll.yourAnswer !== null || poll.asker.isReader);
  const results = closed.filter(isToSee);
  const toVote = open.filter(
    (poll) => poll.yourAnswer === null && !poll.asker.isReader,
  ).length;
  return {
    isTold: state !== null,
    open,
    results,
    past: closed.filter((poll) => !isToSee(poll)).reverse(),
    call:
      toVote > 0
        ? { kind: "vote", count: toVote }
        : results.length > 0
          ? { kind: "results" }
          : null,
  };
}

/** The poll with this id, wherever it stands in the book; `undefined` once the app no longer holds it. */
export function pollIn(book: PollBook, pollId: string): PollCard | undefined {
  return [...book.open, ...book.results, ...book.past].find(
    (poll) => poll.pollId === pollId,
  );
}

/** How a closed poll came out: the answer with most votes, a tie, or no votes. */
export type PollOutcome =
  | { readonly kind: "won"; readonly text: string; readonly count: number }
  | { readonly kind: "tie" | "none" };

/** The most votes any answer has. */
export function mostVotes(answers: PollCard["answers"]): number {
  return Math.max(0, ...answers.map((answer) => answer.count));
}

/** How `poll` came out. */
export function outcomeOf(poll: PollCard): PollOutcome {
  const most = mostVotes(poll.answers);
  const [first, second] = poll.answers.filter((each) => each.count === most);
  if (most === 0 || first === undefined) {
    return { kind: "none" };
  }
  return second === undefined
    ? { kind: "won", text: first.text, count: most }
    : { kind: "tie" };
}

/** Whether a poll is ready to ask: a question, and answers that are written and all different. */
export function readyToAsk(
  question: string,
  answers: readonly string[],
): boolean {
  const written = answers.map((answer) => answer.trim());
  return (
    question.trim() !== "" &&
    written.every((answer) => answer !== "") &&
    new Set(written).size === written.length
  );
}
