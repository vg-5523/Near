/**
 * Who may open, vote on and close a poll, and what a poll's question and
 * answers must be (`docs/specs/005-room-polls.md`, rules 1 to 4, 10 and 11,
 * and defaults a, c, e, f, g and k).
 *
 * Pure: every answer comes from what it is handed.
 */

import { countCodePoints, holdsUnshownCharacter } from "@proximity/shared";
import type {
  PollCloseRefusalCode,
  PollCreateRefusalCode,
  PollVoteRefusalCode,
} from "@proximity/shared/protocol";
import { MIN_POLL_ANSWERS } from "@proximity/shared/protocol";
import type { MemberMove } from "../featureRooms.ts";
import type { PollConfig } from "./pollConfig.ts";

/**
 * Characters a person cannot see that are not spaces: the soft hyphen,
 * the zero-width space, non-joiner and joiner, the word joiner and the
 * byte-order mark. Written as escapes, since they cannot be read as
 * themselves, and as alternatives rather than a class, which a joiner inside
 * would make misleading.
 */
const UNSEEN = /\u00AD|\u200B|\u200C|\u200D|\u2060|\uFEFF/gu;

/** A text as a person sees it, for telling blank and same apart (default a): without the characters `UNSEEN` lists, and without spaces at either end. */
function seenForm(text: string): string {
  return text.replace(UNSEEN, "").trim();
}

/** A poll's question and answers as the server keeps them: with the spaces at either end dropped (default a). */
export interface PollDraft {
  readonly question: string;
  readonly answers: readonly string[];
}

/** Whether a character is a space dropped from the ends of a text: white space that `holdsUnshownCharacter` does not refuse. */
function isDroppedSpace(character: string): boolean {
  return /^\s$/u.test(character) && !holdsUnshownCharacter(character);
}

/**
 * A text with the spaces at either end dropped. A line break or a tab there
 * is kept, so that it is refused like one anywhere else in the text.
 */
function withoutEndSpaces(text: string): string {
  // eslint-disable-next-line @typescript-eslint/no-misused-spread -- the ends are read by code point
  const characters = [...text];
  let start = 0;
  let end = characters.length;
  while (start < end && isDroppedSpace(characters[start] ?? "")) {
    start += 1;
  }
  while (end > start && isDroppedSpace(characters[end - 1] ?? "")) {
    end -= 1;
  }
  return characters.slice(start, end).join("");
}

/** The draft as sent, with the spaces at the start and end of each text dropped. */
export function tidyDraft(
  question: string,
  answers: readonly string[],
): PollDraft {
  return {
    question: withoutEndSpaces(question),
    answers: answers.map(withoutEndSpaces),
  };
}

/** What the rules need to know of one open poll. */
export interface PollFacts {
  /** The member key of its creator. */
  readonly creator: string;
  /** Its answers, in the order they were given. */
  readonly answers: readonly string[];
}

/**
 * The first refusal that applies to a member opening a poll in their room,
 * in the order of default k: a poll of theirs open there, the room full, the
 * question, the answers. Returns `null` when the poll may open. A member with
 * no room, or in another, is refused `WRONG_ROOM` before this is asked.
 *
 * "Full" counts every open poll, so a merged room that holds more than
 * `maxOpenPolls` stays full until fewer are open (default e).
 */
export function createRefusal(asked: {
  readonly open: readonly PollFacts[];
  readonly memberKey: string;
  readonly draft: PollDraft;
  readonly config: PollConfig;
}): PollCreateRefusalCode | null {
  const { open, memberKey, draft, config } = asked;
  if (open.some((poll) => poll.creator === memberKey)) {
    return "ALREADY_OPEN";
  }
  if (open.length >= config.maxOpenPolls) {
    return "ROOM_FULL";
  }
  return draftRefusal(draft, config);
}

/** The first thing wrong with a tidied draft: the question (blank, long, an unshown character), then how many answers, then each answer (blank, long, an unshown character), then a repeat. */
export function draftRefusal(
  draft: PollDraft,
  config: PollConfig,
): PollCreateRefusalCode | null {
  if (seenForm(draft.question) === "") {
    return "QUESTION_EMPTY";
  }
  if (countCodePoints(draft.question) > config.questionMax) {
    return "QUESTION_TOO_LONG";
  }
  if (holdsUnshownCharacter(draft.question)) {
    return "QUESTION_UNSHOWN_CHARACTER";
  }
  if (draft.answers.length < MIN_POLL_ANSWERS) {
    return "TOO_FEW_ANSWERS";
  }
  if (draft.answers.length > config.maxOptions) {
    return "TOO_MANY_ANSWERS";
  }
  if (draft.answers.some((answer) => seenForm(answer) === "")) {
    return "ANSWER_EMPTY";
  }
  if (
    draft.answers.some((answer) => countCodePoints(answer) > config.answerMax)
  ) {
    return "ANSWER_TOO_LONG";
  }
  if (draft.answers.some(holdsUnshownCharacter)) {
    return "ANSWER_UNSHOWN_CHARACTER";
  }
  const seen = new Set(
    draft.answers.map((answer) => seenForm(answer).toLowerCase()),
  );
  if (seen.size < draft.answers.length) {
    return "ANSWERS_REPEATED";
  }
  return null;
}

/**
 * The room an ended room's activity carries on in (spec 005 rule 7: an
 * activity follows its players when they all land in one room, and never
 * spans two): the one room every member who left it at this
 * calculation entered. `null` when any of them entered another room or none,
 * or none left it at this calculation. A member who left earlier was an
 * ordinary leaver and does not count (default h).
 */
export function carriedInto(
  roomId: string,
  moves: readonly Pick<MemberMove, "from" | "to">[],
): string | null {
  const leaving = moves.filter((move) => move.from === roomId);
  const into = leaving[0]?.to ?? null;
  return into !== null && leaving.every((move) => move.to === into)
    ? into
    : null;
}

/**
 * The refusal of a vote: `CLOSED` when no poll with that id is open in the
 * member's room (default g), `NO_SUCH_ANSWER` for an index past its answers.
 * `null` when the vote counts, a changed vote included (rule 3, default c).
 */
export function voteRefusal(
  poll: PollFacts | null,
  answer: number,
): PollVoteRefusalCode | null {
  if (poll === null) {
    return "CLOSED";
  }
  if (answer >= poll.answers.length) {
    return "NO_SUCH_ANSWER";
  }
  return null;
}

/**
 * The refusal of a request to close a poll: `CLOSED` when no poll with that id
 * is open in the member's room, `NOT_YOURS` when they did not create it. A
 * creator back in the room after leaving it may close it again (default f).
 */
export function closeRefusal(
  poll: PollFacts | null,
  memberKey: string,
): PollCloseRefusalCode | null {
  if (poll === null) {
    return "CLOSED";
  }
  if (poll.creator !== memberKey) {
    return "NOT_YOURS";
  }
  return null;
}
