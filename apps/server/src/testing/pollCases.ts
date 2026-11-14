/**
 * What spec 005's cases share: a scene with poll settings of its own, a poll
 * opened through the scene so the privacy scan searches the log for its
 * texts, and readers of what each member was last told about polls.
 */

import {
  memberKeySchema,
  pollChangedEvent,
  pollClosedEvent,
  type ClosedPoll,
  type PollsState,
  type RequestReply,
} from "@proximity/shared/protocol";
import type { PollConfig } from "../polls/pollConfig.ts";
import type { Mark, RoomScene } from "./roomScene.ts";

/**
 * The poll settings the cases run with: the spec's starting values, but with
 * `count_delay` at 2.5 s. The scene sits 1 s past a tick, so a count changed
 * at a tick is told 1.5 s after the next `advance` of one tick ends, where a
 * case can see it has not been told yet; and repeated `elapse` of it from
 * there leaves the scene 1 s or 3.5 s past a tick, never on one.
 */
export const CASE_POLLS: PollConfig = Object.freeze({
  maxOptions: 4,
  maxOpenPolls: 3,
  pollLengthMs: 5 * 60_000,
  questionMax: 120,
  answerMax: 40,
  countDelayMs: 2_500,
});

/** Opens a poll as `name` in `roomId`, handing its texts to the privacy scan. */
export function openPoll(
  scene: RoomScene,
  name: string,
  roomId: string,
  question: string,
  answers: readonly string[],
): Promise<RequestReply<"poll:create">> {
  scene.keepText(question);
  for (const answer of answers) {
    scene.keepText(answer);
  }
  return scene
    .client(name)
    .request("poll:create", { roomId, question, answers: [...answers] });
}

/** The poll id of an accepted `poll:create`; throws for a refusal. */
export function pollIdOf(reply: RequestReply<"poll:create">): string {
  if (!reply.ok) {
    throw new Error(`The poll was refused with ${reply.code}.`);
  }
  return reply.data.pollId;
}

/** Votes as `name`. */
export function vote(
  scene: RoomScene,
  name: string,
  roomId: string,
  pollId: string,
  answer: number,
): Promise<RequestReply<"poll:vote">> {
  return scene.client(name).request("poll:vote", { roomId, pollId, answer });
}

/** The last poll state `name` was told since `since`; `null` when none. */
export async function lastPolls(
  scene: RoomScene,
  name: string,
  since: Mark | null,
): Promise<PollsState | null> {
  return (await scene.eventsOf(name, pollChangedEvent, since)).at(-1) ?? null;
}

/** The final counts `name` was told since `since`. */
export function closedFor(
  scene: RoomScene,
  name: string,
  since: Mark | null,
): Promise<ClosedPoll[]> {
  return scene.eventsOf(name, pollClosedEvent, since);
}

/** Each open poll in a state as `question: count, count`, and the sum of its counts. */
export function countsIn(state: PollsState | null): string[] {
  return (state?.polls ?? []).map(
    (poll) =>
      `${poll.question}: ${poll.answers.map((a) => String(a.count)).join(", ")}`,
  );
}

/** The total of one poll's counts in a state; `null` when the poll is not in it. */
export function totalOf(
  state: PollsState | null,
  pollId: string,
): number | null {
  const poll = state?.polls.find((each) => each.pollId === pollId);
  return poll === undefined
    ? null
    : poll.answers.reduce((sum, answer) => sum + answer.count, 0);
}

/**
 * What is wrong with what `names` were last told: a poll id open in two
 * rooms at once, by each member's last state since `since`.
 */
export async function pollsInTwoRooms(
  scene: RoomScene,
  names: readonly string[],
  since: Mark | null,
): Promise<string[]> {
  const roomOfPoll = new Map<string, string>();
  const problems: string[] = [];
  for (const name of names) {
    const state = await lastPolls(scene, name, since);
    for (const poll of state?.polls ?? []) {
      const seen = roomOfPoll.get(poll.pollId);
      if (seen !== undefined && seen !== state?.roomId) {
        problems.push(
          `${poll.pollId} is open in ${seen} and ${state?.roomId ?? ""}`,
        );
      }
      roomOfPoll.set(poll.pollId, state?.roomId ?? "");
    }
  }
  return problems;
}

/**
 * What is wrong with every poll event `names` received: a member key
 * anywhere but as a poll's creator. A vote is told only as a count, and the
 * reader's own answer as an index.
 */
export async function votersNamed(
  scene: RoomScene,
  names: readonly string[],
): Promise<string[]> {
  const problems: string[] = [];
  const check = (value: unknown, path: string): void => {
    if (typeof value === "string") {
      if (
        memberKeySchema.safeParse(value).success &&
        !path.endsWith(".creator")
      ) {
        problems.push(`${path} names ${value}`);
      }
    } else if (Array.isArray(value)) {
      (value as unknown[]).forEach((item, i) => {
        check(item, `${path}[${String(i)}]`);
      });
    } else if (typeof value === "object" && value !== null) {
      for (const [key, item] of Object.entries(value)) {
        if (memberKeySchema.safeParse(key).success) {
          problems.push(`${path} has the key ${key}`);
        }
        check(item, `${path}.${key}`);
      }
    }
  };
  for (const name of names) {
    for (const state of await scene.eventsOf(name, pollChangedEvent, null)) {
      check(state, `${name} poll:changed`);
    }
    for (const closed of await closedFor(scene, name, null)) {
      check(closed, `${name} poll:closed`);
    }
  }
  return problems;
}
