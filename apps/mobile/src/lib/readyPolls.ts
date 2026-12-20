/**
 * The polls that are ready to ask (`docs/specs/019-ready-made-polls.md`).
 * Their words are in the wording module; the server cannot tell one from a
 * poll somebody wrote.
 */

import type { PollsState } from "@proximity/shared/protocol";
import { say } from "../wording";

/** The ready-made polls, in the order they are offered. */
export const READY_POLLS = [
  "loud",
  "hungry",
  "staying",
  "firstTime",
  "from",
] as const;

/** One of the ready-made polls. */
export type ReadyPoll = (typeof READY_POLLS)[number];

/** A poll's words, to be asked as they are or changed first. */
export interface PollDraft {
  readonly question: string;
  readonly answers: readonly string[];
}

/** The words of a ready-made poll. */
export function readyPoll(poll: ReadyPoll): PollDraft {
  return {
    question: say(`polls.ready.${poll}`),
    answers: say(`polls.ready.${poll}.answers`).split("\n"),
  };
}

/** Those that fit what the server allows a poll; all of them until it has said. */
export function readyPollsWithin(
  limits: PollsState["limits"] | undefined,
): readonly ReadyPoll[] {
  return READY_POLLS.filter((poll) => {
    const { question, answers } = readyPoll(poll);
    return (
      limits === undefined ||
      (question.length <= limits.questionMax &&
        answers.length <= limits.maxOptions &&
        answers.every((answer) => answer.length <= limits.answerMax))
    );
  });
}
