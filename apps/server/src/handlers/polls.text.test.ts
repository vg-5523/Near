/**
 * Tests that a poll's question and each of its answers are refused, as a
 * nickname is, when they hold a control character (a line break and a tab
 * among them), a line or paragraph separator, or a character that sets the
 * direction of the text around it; anywhere in the text, its ends included.
 * On the real server, in the scene.
 *
 * Each character is built from its code point, so this file holds none of
 * them as itself.
 */

import { afterEach, describe, expect, it } from "vitest";
import { ORIGIN, startScene, type RoomScene } from "../testing/roomScene.ts";
import { CASE_POLLS, lastPolls, openPoll } from "../testing/pollCases.ts";

const CASE_MS = 60_000;

/** One of each kind of character refused, by its code point. */
const REFUSED: readonly (readonly [string, number])[] = [
  ["a line feed", 0x0a],
  ["a carriage return", 0x0d],
  ["a tab", 0x09],
  ["another control character", 0x01],
  ["delete", 0x7f],
  ["a C1 control character", 0x85],
  ["a line separator", 0x2028],
  ["a paragraph separator", 0x2029],
  ["the Arabic letter mark", 0x061c],
  ["the left-to-right mark", 0x200e],
  ["the right-to-left mark", 0x200f],
  ["a left-to-right embedding", 0x202a],
  ["a right-to-left override", 0x202e],
  ["a left-to-right isolate", 0x2066],
  ["the pop directional isolate", 0x2069],
];

/** The places in a text a refused character is tried at. */
function placed(character: string): readonly string[] {
  return [`Lu${character}nch?`, `${character}Lunch?`, `Lunch?${character}`];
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
    "refuses each kind in the question, once per request, and opens no poll",
    async () => {
      scene = await startScene({ config: { polls: CASE_POLLS } });
      const roomId =
        (await scene.roomAt(["Ana", "Ben"], ORIGIN)).room?.id ?? "";
      let sent = createReplies(scene);
      for (const [kind, codePoint] of REFUSED) {
        for (const question of placed(String.fromCodePoint(codePoint))) {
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
    "refuses each kind in each answer, once per request, and opens no poll",
    async () => {
      scene = await startScene({ config: { polls: CASE_POLLS } });
      const roomId =
        (await scene.roomAt(["Ana", "Ben"], ORIGIN)).room?.id ?? "";
      let sent = createReplies(scene);
      for (const [kind, codePoint] of REFUSED) {
        const character = String.fromCodePoint(codePoint);
        for (let at = 0; at < ANSWERS.length; at += 1) {
          for (const text of placed(character)) {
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
