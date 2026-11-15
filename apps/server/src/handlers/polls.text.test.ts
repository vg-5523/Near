/**
 * Tests that a poll's question and each of its answers are refused, as a
 * nickname is, when they hold a control character (a line break and a tab
 * among them), a line or paragraph separator, or a character that sets the
 * direction of the text around it, inside the text; a line break or a tab
 * at either end is dropped with the spaces there.
 * On the real server, in the scene.
 *
 * Each character is built from its code point, so this file holds none of
 * them as itself.
 */

import { afterEach, describe, expect, it } from "vitest";
import { ORIGIN, startScene, type RoomScene } from "../testing/roomScene.ts";
import { CASE_POLLS, lastPolls, openPoll } from "../testing/pollCases.ts";

const CASE_MS = 60_000;

/** The refused characters that are white space, and so dropped at a text's ends with the spaces, by their code points. */
const TRIMMED: readonly (readonly [string, number])[] = [
  ["a line feed", 0x0a],
  ["a carriage return", 0x0d],
  ["a tab", 0x09],
  ["a line separator", 0x2028],
  ["a paragraph separator", 0x2029],
];

/** The refused characters that are not white space, and so are refused at the ends too, by their code points. */
const KEPT: readonly (readonly [string, number])[] = [
  ["another control character", 0x01],
  ["delete", 0x7f],
  ["a C1 control character", 0x85],
  ["the Arabic letter mark", 0x061c],
  ["the left-to-right mark", 0x200e],
  ["the right-to-left mark", 0x200f],
  ["a left-to-right embedding", 0x202a],
  ["a right-to-left override", 0x202e],
  ["a left-to-right isolate", 0x2066],
  ["the pop directional isolate", 0x2069],
];

/** One of each kind of character refused inside a text. */
const REFUSED = [...TRIMMED, ...KEPT];

/** The places in a text a refused character is tried at: inside it, and at the ends when it is not dropped there. */
function placed(character: string, codePoint: number): readonly string[] {
  const inside = `Lu${character}nch?`;
  return TRIMMED.some(([, trimmed]) => trimmed === codePoint)
    ? [inside]
    : [inside, `${character}Lunch?`, `Lunch?${character}`];
}

const ANSWERS = ["now", "soon", "later", "never"] as const;

let scene: RoomScene | null = null;

afterEach(async () => {
  await scene?.stop();
  scene = null;
});

/** How many replies to `poll:create` Ana has received. */
function createReplies(room: RoomScene): number {
  return room
    .client("Ana")
    .transcript()
    .filter((entry) => entry.kind === "reply" && entry.name === "poll:create")
    .length;
}

describe("characters a poll's text may not hold", () => {
  it(
    "spec 005 case 17: each kind in the question is refused as the question's, once per request, and opens no poll",
    async () => {
      scene = await startScene({ config: { polls: CASE_POLLS } });
      const roomId =
        (await scene.roomAt(["Ana", "Ben"], ORIGIN)).room?.id ?? "";
      let sent = createReplies(scene);
      for (const [kind, codePoint] of REFUSED) {
        for (const question of placed(
          String.fromCodePoint(codePoint),
          codePoint,
        )) {
          expect
            .soft(
              await openPoll(scene, "Ana", roomId, question, ["now", "later"]),
              `${kind} in the question`,
            )
            .toEqual({ ok: false, code: "QUESTION_UNSHOWN_CHARACTER" });
          sent += 1;
          expect.soft(createReplies(scene), kind).toBe(sent);
        }
      }
      await scene.settle();
      expect.soft((await lastPolls(scene, "Ben", null))?.polls).toEqual([]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 005 case 17: each kind in each answer is refused as an answer's, once per request, and opens no poll",
    async () => {
      scene = await startScene({ config: { polls: CASE_POLLS } });
      const roomId =
        (await scene.roomAt(["Ana", "Ben"], ORIGIN)).room?.id ?? "";
      let sent = createReplies(scene);
      for (const [kind, codePoint] of REFUSED) {
        const character = String.fromCodePoint(codePoint);
        for (let at = 0; at < ANSWERS.length; at += 1) {
          for (const text of placed(character, codePoint)) {
            const answers = ANSWERS.map((answer, i) =>
              i === at ? text : answer,
            );
            expect
              .soft(
                await openPoll(scene, "Ana", roomId, "Lunch?", answers),
                `${kind} in answer ${String(at + 1)}`,
              )
              .toEqual({ ok: false, code: "ANSWER_UNSHOWN_CHARACTER" });
            sent += 1;
            expect.soft(createReplies(scene), kind).toBe(sent);
          }
        }
      }
      await scene.settle();
      expect.soft((await lastPolls(scene, "Ben", null))?.polls).toEqual([]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "opens a poll whose texts have line breaks and tabs only at their ends, and shows them without",
    async () => {
      scene = await startScene({ config: { polls: CASE_POLLS } });
      const roomId =
        (await scene.roomAt(["Ana", "Ben"], ORIGIN)).room?.id ?? "";
      const ends = TRIMMED.map(([, codePoint]) =>
        String.fromCodePoint(codePoint),
      ).join("");
      const reply = await openPoll(scene, "Ana", roomId, `Lunch?${ends}`, [
        `${ends}now`,
        `later ${ends}`,
      ]);
      expect.soft(reply).toMatchObject({ ok: true });
      await scene.settle();
      expect
        .soft(
          (await lastPolls(scene, "Ben", null))?.polls.map((poll) => [
            poll.question,
            poll.answers.map((answer) => answer.text),
          ]),
        )
        .toEqual([["Lunch?", ["now", "later"]]]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "opens a poll whose texts hold spaces, an emoji and letters of a right-to-left script",
    async () => {
      scene = await startScene({ config: { polls: CASE_POLLS } });
      const roomId =
        (await scene.roomAt(["Ana", "Ben"], ORIGIN)).room?.id ?? "";
      const hebrew = String.fromCodePoint(0x05e9, 0x05dc, 0x05d5, 0x05dd);
      const pizza = String.fromCodePoint(0x1f355);
      const reply = await openPoll(scene, "Ana", roomId, ` Lunch ${pizza}? `, [
        hebrew,
        "two words",
      ]);
      expect.soft(reply.ok).toBe(true);
      await scene.settle();
      expect
        .soft(
          (await lastPolls(scene, "Ben", null))?.polls.map((poll) => [
            poll.question,
            poll.answers.map((answer) => answer.text),
          ]),
        )
        .toEqual([[`Lunch ${pizza}?`, [hebrew, "two words"]]]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );
});
