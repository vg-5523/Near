/**
 * Tests of room polls on the app (spec 005): when a refused poll could be
 * asked and what the member is told (rule 11, cases 5, 12 and 13, default
 * e), which room a notice is shown in and which answer is the newest, the
 * server's clock from the welcome, which final counts are shown (default d),
 * and the state source's catch-up.
 */

import { describe, expect, it } from "vitest";
import type {
  ClosedPoll,
  OpenPoll,
  PollsState,
} from "@proximity/shared/protocol";
import { say } from "../wording";
import { SHOW_EVERYTHING, createWordHider } from "./cussFilter";
import {
  NO_NOTICE,
  POLLS_SOURCE,
  canAsk,
  canClose,
  claimClose,
  closeNotice,
  createNotice,
  fileAnswer,
  keepClosing,
  placeFreeAtMs,
  pollAsShown,
  refreshNotice,
  releaseClose,
  serverNowMs,
  shownClosings,
  shownNotice,
  voteNotice,
  type PollNotice,
} from "./polls";

const MINUTE = 60_000;
const NOW = 1_000_000_000;

function poll(creator: string, closesInMs: number): OpenPoll {
  return {
    pollId: `1-1.${creator}${String(closesInMs)}`,
    question: "Where?",
    answers: [
      { text: "here", count: 0 },
      { text: "there", count: 0 },
    ],
    creator,
    closesAtMs: NOW + closesInMs,
    yourAnswer: null,
  };
}

function stateOf(polls: readonly OpenPoll[]): PollsState {
  return {
    roomId: "1-1",
    polls,
    limits: {
      maxOptions: 4,
      maxOpenPolls: 3,
      questionMax: 120,
      answerMax: 40,
      pollLengthMs: 5 * MINUTE,
    },
  };
}

function refused(code: string) {
  return { isDelivered: true, reply: { ok: false, code } } as const;
}

/** The notice for a refusal of `poll:create`, holding `state` as `you`. */
function noticeFor(
  code: string,
  state: PollsState | null,
  you = "m9",
): PollNotice | null {
  // The codes are this request's own.
  const outcome = refused(code) as Parameters<typeof createNotice>[0];
  return createNotice(outcome, { state, you });
}

/** What a member is told for `notice` at `nowMs`. */
function told(notice: PollNotice | null, nowMs = NOW): string {
  return notice === null ? "" : say("polls.notice", { notice, nowMs });
}

describe("placeFreeAtMs", () => {
  it("is the first close in a full room (case 5)", () => {
    const three = [
      poll("m1", 2 * MINUTE),
      poll("m2", 5 * MINUTE),
      poll("m3", 5 * MINUTE),
    ];
    expect(placeFreeAtMs(three, 3)).toBe(NOW + 2 * MINUTE);
  });

  it("is the second close when a merge left one over the limit (default e)", () => {
    const four = [
      poll("m4", 4 * MINUTE),
      poll("m1", 1 * MINUTE),
      poll("m2", 3 * MINUTE),
      poll("m3", 5 * MINUTE),
    ];
    expect(placeFreeAtMs(four, 3)).toBe(NOW + 3 * MINUTE);
  });

  it("is null below the limit", () => {
    expect(placeFreeAtMs([poll("m1", MINUTE)], 3)).toBeNull();
  });
});

describe("what a member is told when a poll is refused (rule 11)", () => {
  it("case 5: the room is full of polls, and a place is free in 2 minutes", () => {
    const three = [
      poll("m1", 2 * MINUTE),
      poll("m2", 5 * MINUTE),
      poll("m3", 5 * MINUTE),
    ];
    expect(told(noticeFor("ROOM_FULL", stateOf(three)))).toBe(
      "Not asked: this room is full of polls. 3 open is the most. A place is free in 2 minutes.",
    );
  });

  it("case 12: Ana has one open, and it closes in 3 minutes", () => {
    const polls = [poll("m2", MINUTE), poll("m1", 3 * MINUTE)];
    expect(told(noticeFor("ALREADY_OPEN", stateOf(polls), "m1"))).toBe(
      "Not asked: you already have a poll open in this room. It closes in 3 minutes.",
    );
  });

  it("case 13: the question is too long and the limit is 120; two answers are the same", () => {
    expect(told(noticeFor("QUESTION_TOO_LONG", stateOf([])))).toBe(
      "Not asked: the question is too long. The limit is 120 characters.",
    );
    expect(told(noticeFor("ANSWERS_REPEATED", stateOf([])))).toBe(
      "Not asked: two answers are the same.",
    );
  });

  it("names the limit for every code about one", () => {
    expect(told(noticeFor("ANSWER_TOO_LONG", stateOf([])))).toContain(
      "The limit is 40 characters.",
    );
    expect(told(noticeFor("TOO_MANY_ANSWERS", stateOf([])))).toContain(
      "The most is 4.",
    );
    expect(told(noticeFor("TOO_FEW_ANSWERS", stateOf([])))).toContain(
      "at least 2 answers",
    );
    expect(told(noticeFor("QUESTION_EMPTY", stateOf([])))).toContain("blank");
    expect(told(noticeFor("ANSWER_EMPTY", stateOf([])))).toContain("blank");
  });

  it("tells a member with two polls of their own the latest close", () => {
    const polls = [poll("m1", MINUTE), poll("m1", 4 * MINUTE)];
    expect(told(noticeFor("ALREADY_OPEN", stateOf(polls), "m1"))).toContain(
      "It closes in 4 minutes.",
    );
  });

  it("leaves a limit out when no state is held, but too few answers keeps its limit", () => {
    expect(told(noticeFor("QUESTION_TOO_LONG", null))).toBe(
      "Not asked: the question is too long.",
    );
    expect(told(noticeFor("ROOM_FULL", null))).toBe(
      "Not asked: this room is full of polls.",
    );
    expect(told(noticeFor("TOO_MANY_ANSWERS", null))).toBe(
      "Not asked: the poll has too many answers.",
    );
    expect(told(noticeFor("TOO_FEW_ANSWERS", null))).toBe(
      "Not asked: a poll needs at least 2 answers.",
    );
  });

  it("words the wait from the present, and drops the notice once it has lifted", () => {
    const polls = [poll("m1", 2 * MINUTE), poll("m2", 5 * MINUTE)];
    const notice = noticeFor("ALREADY_OPEN", stateOf(polls), "m1");
    const book = fileAnswer(NO_NOTICE, {
      request: 1,
      sentRoomId: "1-1",
      heldRoomId: "1-1",
      notice,
    });
    expect(
      told(shownNotice(book, "1-1", NOW + MINUTE), NOW + MINUTE),
    ).toContain("It closes in 1 minute.");
    expect(shownNotice(book, "1-1", NOW + 2 * MINUTE)).toBeNull();
  });

  it("writes a wait under a minute in seconds", () => {
    const notice = noticeFor(
      "ALREADY_OPEN",
      stateOf([poll("m1", 1_500)]),
      "m1",
    );
    expect(told(notice)).toContain("It closes in 2 seconds.");
  });

  it("says nothing for a poll that opened, and that a request with no answer may have been done", () => {
    const opened = {
      isDelivered: true,
      reply: { ok: true, data: { pollId: "1-2.1" } },
    } as const;
    expect(createNotice(opened, { state: null, you: null })).toBeNull();
    const lost = createNotice(
      { isDelivered: false },
      { state: null, you: null },
    );
    expect(told(lost)).toContain("may or may not");
  });
});

describe("the notices of a vote and a close", () => {
  it("say a closed poll has closed, and only its creator can close one", () => {
    const vote = voteNotice(
      refused("CLOSED") as Parameters<typeof voteNotice>[0],
    );
    const close = closeNotice(
      refused("NOT_YOURS") as Parameters<typeof closeNotice>[0],
    );
    expect(told(vote)).toBe("Not counted: the poll has closed.");
    expect(told(close)).toContain("only the member who asked");
    expect(
      voteNotice({ isDelivered: true, reply: { ok: true, data: {} } }),
    ).toBeNull();
  });
});

describe("fileAnswer and shownNotice", () => {
  const wrongRoom: PollNotice = { kind: "vote", code: "WRONG_ROOM" };
  const lost: PollNotice = { kind: "vote", code: "notDelivered" };
  const closed: PollNotice = { kind: "vote", code: "CLOSED" };

  it("shows a refusal for the room left in the room held when it arrives", () => {
    const book = fileAnswer(NO_NOTICE, {
      request: 1,
      sentRoomId: "1-1",
      heldRoomId: "1-2",
      notice: wrongRoom,
    });
    expect(shownNotice(book, "1-2", NOW)).toBe(wrongRoom);
    expect(shownNotice(book, "1-1", NOW)).toBeNull();
  });

  it("shows a request with no answer there too, and keeps any other answer with the room it named", () => {
    const noAnswer = fileAnswer(NO_NOTICE, {
      request: 1,
      sentRoomId: "1-1",
      heldRoomId: "1-2",
      notice: lost,
    });
    expect(shownNotice(noAnswer, "1-2", NOW)).toBe(lost);
    const other = fileAnswer(NO_NOTICE, {
      request: 1,
      sentRoomId: "1-1",
      heldRoomId: "1-2",
      notice: closed,
    });
    expect(shownNotice(other, "1-1", NOW)).toBe(closed);
    expect(shownNotice(other, "1-2", NOW)).toBeNull();
  });

  it("never lets a late answer to an older request replace a newer one", () => {
    const newer = fileAnswer(NO_NOTICE, {
      request: 2,
      sentRoomId: "1-1",
      heldRoomId: "1-1",
      notice: null,
    });
    const late = fileAnswer(newer, {
      request: 1,
      sentRoomId: "1-1",
      heldRoomId: "1-1",
      notice: lost,
    });
    expect(shownNotice(late, "1-1", NOW)).toBeNull();
  });
});

describe("canAsk", () => {
  it("is off while the reader's own request is out", () => {
    expect(canAsk({ canSend: true, isAsking: false })).toBe(true);
    expect(canAsk({ canSend: true, isAsking: true })).toBe(false);
    expect(canAsk({ canSend: false, isAsking: false })).toBe(false);
  });
});

describe("the wording at the edges", () => {
  it("names no count before the state is known, and says a time already passed is closing now", () => {
    expect(say("polls.toggle", { count: null, isShown: false })).toBe(
      "Show polls",
    );
    expect(say("polls.toggle", { count: 2, isShown: true })).toBe(
      "Hide polls (2 open)",
    );
    expect(
      say("polls.by", { nickname: "Warm Magpie", closesInMs: -5_000 }),
    ).toBe("Asked by Warm Magpie · closing now");
  });
});

describe("serverNowMs", () => {
  it("counts from the welcome's server time, not the phone's clock", () => {
    const welcome = { serverTimeMs: 5_000, receivedAtMs: 100_000 };
    expect(serverNowMs(welcome, 103_000)).toBe(8_000);
    expect(serverNowMs(null, 103_000)).toBe(103_000);
  });
});

describe("shownClosings (default d)", () => {
  const closed = (roomId: string, pollId: string): ClosedPoll => ({
    roomId,
    pollId,
    question: "Where?",
    answers: [{ text: "here", count: 1 }],
    creator: "m1",
    closedAtMs: NOW,
  });

  it("shows a final count in its own room for the poll length from its close, and then no longer", () => {
    const kept = keepClosing(
      keepClosing([], closed("1-1", "1-1.1")),
      closed("1-2", "1-2.1"),
    );
    expect(
      shownClosings(kept, "1-1", NOW + 5 * MINUTE - 1, 5 * MINUTE).map(
        (p) => p.pollId,
      ),
    ).toEqual(["1-1.1"]);
    expect(shownClosings(kept, "1-1", NOW + 5 * MINUTE, 5 * MINUTE)).toEqual(
      [],
    );
    expect(shownClosings(kept, null, NOW, 5 * MINUTE)).toEqual([]);
  });
});

describe("POLLS_SOURCE", () => {
  it("gives the state when answered, and null when refused or not delivered", async () => {
    const state = stateOf([]);
    const answering = (outcome: unknown) => ({
      request: () => Promise.resolve(outcome),
    });
    // A stand-in client: only `request` is used.
    const ask = (outcome: unknown) =>
      POLLS_SOURCE.ask(
        answering(outcome) as Parameters<typeof POLLS_SOURCE.ask>[0],
        "1-1",
      );
    expect(
      await ask({ isDelivered: true, reply: { ok: true, data: state } }),
    ).toBe(state);
    expect(await ask(refused("WRONG_ROOM"))).toBeNull();
    expect(await ask({ isDelivered: false })).toBeNull();
  });
});

describe("pollAsShown: a poll through the reader's cuss filter (spec 006, rule 6)", () => {
  // Made-up words, as the filter's own tests use: "zorp" and "blim" stand for listed words.
  const hide = createWordHider(["zorp", "blim"]);

  it("hides listed words in an open poll's question and answers, and changes nothing else", () => {
    const told: OpenPoll = {
      pollId: "1-1.1",
      question: "Zorp or not?",
      answers: [
        { text: "zorp", count: 3 },
        { text: "blim it", count: 1 },
        { text: "fine", count: 0 },
      ],
      creator: "m1",
      closesAtMs: NOW,
      yourAnswer: 1,
    };
    expect(pollAsShown(told, hide)).toEqual({
      ...told,
      question: "**** or not?",
      answers: [
        { text: "****", count: 3 },
        { text: "**** it", count: 1 },
        { text: "fine", count: 0 },
      ],
    });
    expect(told.question).toBe("Zorp or not?");
  });

  it("hides them in a closed poll's final count too", () => {
    const closed: ClosedPoll = {
      roomId: "1-1",
      pollId: "1-1.1",
      question: "Blim?",
      answers: [{ text: "zorp", count: 2 }],
      creator: "m1",
      closedAtMs: NOW,
    };
    const shown = pollAsShown(closed, hide);
    expect([
      shown.question,
      shown.answers[0]?.text,
      shown.answers[0]?.count,
    ]).toEqual(["****?", "****", 2]);
  });

  it("shows the text as told with the filter off", () => {
    const told = poll("m1", MINUTE);
    expect(pollAsShown(told, SHOW_EVERYTHING)).toEqual(told);
  });
});

describe("refreshNotice: a wait follows the room's polls as they are told (rule 11)", () => {
  const three = [
    poll("m1", 2 * MINUTE),
    poll("m2", 4 * MINUTE),
    poll("m3", 5 * MINUTE),
  ];

  /** A refusal of `poll:create` filed for room 1-1, holding `state` as `you`. */
  function filed(code: string, state: PollsState, you = "m9") {
    return fileAnswer(NO_NOTICE, {
      request: 1,
      sentRoomId: "1-1",
      heldRoomId: "1-1",
      notice: noticeFor(code, state, you),
    });
  }

  it("drops a notice whose wait passed while the phone was not told, though the room is full again", () => {
    // Refused at 2:00 with a place free at 2:02.
    const book = filed("ROOM_FULL", stateOf(three));
    expect(told(shownNotice(book, "1-1", NOW))).toContain(
      "A place is free in 2 minutes.",
    );
    // m1's poll closes on its timer at 2:02 and m4's opens at 2:03, closing
    // at 2:08; the phone is told only at 2:03:30, with the next place free
    // at 2:04.
    const later = [poll("m2", 4 * MINUTE), poll("m3", 5 * MINUTE)];
    const back = refreshNotice(book, {
      state: stateOf([...later, poll("m4", 8 * MINUTE)]),
      you: "m9",
    });
    expect(shownNotice(back, "1-1", NOW + 3.5 * MINUTE)).toBeNull();
    expect(back.notice).toBeNull();
  });

  it("spec 005 case 18: the new wait is shown at once when a poll closes early and the room stays full", () => {
    const four = [...three, poll("m4", 3 * MINUTE)];
    const book = filed("ROOM_FULL", stateOf(four));
    expect(told(shownNotice(book, "1-1", NOW))).toContain(
      "A place is free in 3 minutes.",
    );
    // m4's poll, the one that would free a place first, closes early.
    const after = refreshNotice(book, { state: stateOf(three), you: "m9" });
    expect(told(shownNotice(after, "1-1", NOW))).toContain(
      "A place is free in 2 minutes.",
    );
    expect(after.request).toBe(book.request);
  });

  it("spec 005 case 18: the notice goes at once when a poll closes early and a place is free", () => {
    const book = filed("ROOM_FULL", stateOf(three));
    expect(shownNotice(book, "1-1", NOW)).not.toBeNull();
    const after = refreshNotice(book, {
      state: stateOf(three.slice(1)),
      you: "m9",
    });
    expect(shownNotice(after, "1-1", NOW)).toBeNull();
    // A poll opened after that does not bring the notice back.
    expect(
      shownNotice(
        refreshNotice(after, { state: stateOf(three), you: "m9" }),
        "1-1",
        NOW,
      ),
    ).toBeNull();
  });

  it('drops an "already open" notice when the reader\'s own poll closes early', () => {
    const book = filed("ALREADY_OPEN", stateOf(three), "m2");
    expect(told(shownNotice(book, "1-1", NOW))).toContain(
      "It closes in 4 minutes.",
    );
    const after = refreshNotice(book, {
      state: stateOf([three[0], three[2]].filter((each) => each !== undefined)),
      you: "m2",
    });
    expect(shownNotice(after, "1-1", NOW)).toBeNull();
  });

  it("leaves the book as it is for the same wait, another notice, another room's polls or none", () => {
    const book = filed("ROOM_FULL", stateOf(three));
    expect(refreshNotice(book, { state: stateOf(three), you: "m9" })).toBe(
      book,
    );
    expect(refreshNotice(book, { state: null, you: "m9" })).toBe(book);
    const elsewhere = { ...stateOf([]), roomId: "1-2" };
    expect(refreshNotice(book, { state: elsewhere, you: "m9" })).toBe(book);
    const tooLong = filed("QUESTION_TOO_LONG", stateOf(three));
    expect(refreshNotice(tooLong, { state: stateOf([]), you: "m9" })).toBe(
      tooLong,
    );
    expect(refreshNotice(NO_NOTICE, { state: stateOf([]), you: "m9" })).toBe(
      NO_NOTICE,
    );
  });
});

describe("what a member is told when a poll's text holds a character it may not (rule 1)", () => {
  it("says which of the question and the answers holds it", () => {
    expect(told(noticeFor("QUESTION_UNSHOWN_CHARACTER", stateOf([])))).toBe(
      "Not asked: the question has a line break, a tab or a hidden control character.",
    );
    expect(told(noticeFor("ANSWER_UNSHOWN_CHARACTER", stateOf([])))).toBe(
      "Not asked: an answer has a line break, a tab or a hidden control character.",
    );
  });
});

describe("claimClose and releaseClose: the guard on a second close", () => {
  it("spec 005 case 16: a second press of close before the first is answered sends nothing", () => {
    const closing = new Set<string>();
    const sent: string[] = [];
    const press = (pollId: string) => {
      if (claimClose(closing, pollId)) {
        sent.push(pollId);
      }
    };
    press("1-1.1");
    press("1-1.1");
    expect(sent).toEqual(["1-1.1"]);
    // Another poll's close is its own.
    press("1-1.2");
    expect(sent).toEqual(["1-1.1", "1-1.2"]);
    // Once the first is answered, a close of that poll can be sent again.
    releaseClose(closing, "1-1.1");
    press("1-1.1");
    expect(sent).toEqual(["1-1.1", "1-1.2", "1-1.1"]);
  });
});

describe("canClose", () => {
  it("is off for a poll while the reader's own close of it is out, and for no other", () => {
    const closing = new Set(["1-1.1"]);
    expect(canClose({ canSend: true, closing }, "1-1.1")).toBe(false);
    expect(canClose({ canSend: true, closing }, "1-1.2")).toBe(true);
    expect(canClose({ canSend: false, closing: new Set() }, "1-1.2")).toBe(
      false,
    );
  });
});
