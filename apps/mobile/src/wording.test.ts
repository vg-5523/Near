/**
 * Tests of the wording: the room line's size, framed as how far the room
 * reaches; the word "name" for a person's name; the position report's
 * sentences; and the room's, the composer's and the keys' short sentences.
 */

import { describe, expect, it } from "vitest";
import { formatDistance } from "./lib/format";
import { diagClock, say } from "./wording";

/** The room line for a room of 12 that began at the epoch, with `reachM`. */
function roomLine(reachM: number | null): string {
  return say("chat.room", { beganAtMs: 0, memberCount: 12, reachM });
}

describe("chat.room", () => {
  it("says how far the room reaches, as the room's size", () => {
    expect(roomLine(150)).toMatch(
      /^In a room of 12 that reaches about 150 m from you, since /u,
    );
  });

  it("says the cap as that far or more", () => {
    expect(roomLine(1_000)).toMatch(
      /^In a room of 12 that reaches 1 km or more from you, since /u,
    );
  });

  it("says a number above the cap as the cap or more", () => {
    expect(roomLine(1_500)).toMatch(
      /^In a room of 12 that reaches 1 km or more from you, since /u,
    );
  });

  it("says nothing about size with no number", () => {
    expect(roomLine(null)).toMatch(/^In a room of 12 since /u);
    expect(roomLine(null)).not.toMatch(/reach|m from/u);
  });
});

describe("formatDistance", () => {
  it("writes metres below a kilometre and kilometres from one on", () => {
    expect(formatDistance(50)).toBe("50 m");
    expect(formatDistance(950)).toBe("950 m");
    expect(formatDistance(1_000)).toBe("1 km");
    expect(formatDistance(1_500)).toBe("1.5 km");
  });
});

describe("a person's name", () => {
  it("says name, never nickname, on the chat screen", () => {
    expect(say("chat.you", { nickname: "Curious Otter" })).toBe(
      "Your name in this room: Curious Otter",
    );
    expect(say("chat.another")).toBe("Another name");
  });

  it("says name in each refusal of another name", () => {
    expect(say("chat.another.NO_ROOM")).toBe(
      "No new name: you are not in a room.",
    );
    expect(say("chat.another.WRONG_ROOM")).toBe(
      "No new name: your room changed before the request arrived.",
    );
    expect(say("chat.another.NO_MORE")).toBe(
      "No new name: you have changed it as many times as one room allows.",
    );
    expect(say("chat.another.INVALID_PAYLOAD")).toBe(
      "No new name: the server refused the request as malformed.",
    );
    expect(say("chat.another.INTERNAL")).toBe(
      "No new name: the server failed while handling the request.",
    );
    expect(say("chat.another.UNKNOWN_REQUEST")).toBe(
      "No new name: the app and the server are different versions.",
    );
    expect(say("chat.another.notDelivered")).toBe(
      "The server did not answer in time. Your name may or may not have changed.",
    );
  });

  it("says name in the merge's line about a name already taken", () => {
    expect(say("chat.merge.joinedOlderRenamed")).toBe(
      "Your room joined an older room. Someone there already had your name, so you have a new one.",
    );
  });

  it("says a request for another name is on its way", () => {
    expect(say("name.asking")).toBe("Getting another name…");
  });

  it("says what a name is", () => {
    expect(say("name.note")).toBe(
      "The app gives everyone a name for each room. It changes when your room does.",
    );
  });
});

describe("the position report", () => {
  it("sends nobody to the debug screen when location is refused", () => {
    expect(say("report.permissionRefused")).toBe(
      "The app can't put you in a room without your location. You can allow it in your phone's settings.",
    );
  });

  it("sends nobody to the debug screen when the phone cannot find itself", () => {
    expect(say("report.unavailable")).toBe(
      "Your phone couldn't find where it is. The app keeps trying.",
    );
  });
});

describe("the room", () => {
  it("counts who is here and who is away", () => {
    expect(say("room.here", { count: 11 })).toBe("11 here");
    expect(say("room.here", { count: 1 })).toBe("1 here");
    expect(say("room.away", { count: 1 })).toBe("1 away");
    expect(say("room.away", { count: 3 })).toBe("3 away");
  });

  it("says who the reader is here", () => {
    expect(say("room.youAre", { nickname: "Curious Otter" })).toBe(
      "You are Curious Otter here.",
    );
  });

  it("counts the people in the room, one as a person", () => {
    expect(say("room.members", { count: 12 })).toBe("12 people in this room");
    expect(say("room.members", { count: 1 })).toBe("1 person in this room");
  });

  it("says the room's facts, leaving out what stands elsewhere or has no space", () => {
    const facts = { hereCount: 3, ageMs: 5_000, awayCount: null };
    expect(say("room.facts", facts)).toBe("3 here, 5 seconds old");
    expect(say("room.facts", { ...facts, awayCount: 1 })).toBe(
      "3 here, 5 seconds old, 1 away",
    );
    expect(say("room.facts", { ...facts, hereCount: null })).toBe(
      "5 seconds old",
    );
    expect(say("room.facts", { ...facts, ageMs: null })).toBe("3 here");
  });

  it("names a shout's sender inside their room only", () => {
    const shout = { isReader: false, sentAtMs: 0 };
    expect(say("shout.from", { ...shout, nickname: "Curious Otter" })).toMatch(
      /^Curious Otter shouted at /,
    );
    expect(say("shout.from", { ...shout, nickname: null })).toMatch(
      /^Shouted from another room at /,
    );
    expect(
      say("shout.from", {
        ...shout,
        nickname: "Curious Otter",
        isReader: true,
      }),
    ).toMatch(/^You shouted at /);
    expect(say("chat.shout", { nickname: null, text: "Hello" })).toBe(
      "Someone in another room shouted: “Hello”",
    );
  });

  it("says how long until a shout or the end of a pause", () => {
    expect(say("shout.wait", { waitMs: 600_000 })).toBe(
      "You can shout again in 10 minutes.",
    );
    expect(say("pause.goOnIn", { waitMs: 119_200 })).toBe("Go on in 2:00");
    expect(say("pause.goOnIn", { waitMs: 400 })).toBe("Go on in 0:01");
    expect(say("shout.left", { left: 12 })).toBe("12 left");
    expect(say("shout.left", { left: -3 })).toBe("3 too many");
  });

  it("says the room's age", () => {
    expect(say("room.age", { ageMs: 38 * 60_000 })).toBe("38 minutes old");
    expect(say("room.age", { ageMs: 1_000 })).toBe("1 second old");
    expect(say("room.age", { ageMs: (3 * 24 + 4) * 60 * 60_000 })).toBe(
      "3 days 4 hours old",
    );
  });

  it("names the way to close what is open over the page", () => {
    expect(say("sheet.close")).toBe("Close");
  });
});

describe("the composer and the keys", () => {
  it("says when a person can write", () => {
    expect(say("composer.noRoom")).toBe("You can write when you're in a room.");
    expect(say("composer.stopped")).toBe("Nothing can be sent from here.");
  });

  it("names the strip's key that takes the connection back to this page", () => {
    expect(say("strip.useHere")).toBe("Use it here");
  });

  it("names the polls key with no count in it", () => {
    expect(say("polls.key")).toBe("Polls");
  });

  it("names the debug screen's row for the gallery", () => {
    expect(say("debug.gallery")).toBe("Gallery");
  });
});

describe("line.time", () => {
  it("writes a line's time in hours and minutes, with no seconds", () => {
    const atMs = Date.UTC(2026, 10, 14, 19, 5, 42);
    expect(say("line.time", { atMs })).not.toMatch(/42/u);
    expect(say("line.time", { atMs })).toMatch(/\d{1,2}\D\d{2}/u);
  });
});

describe("chat.title", () => {
  it("names the app", () => {
    expect(say("chat.title")).toBe("Near");
  });
});

describe("chat.pollOpened", () => {
  it("says who asked and the question, and asks for a vote", () => {
    expect(
      say("chat.pollOpened", {
        nickname: "Ana",
        question: "Where should we eat?",
      }),
    ).toBe("Ana asked the room: \u201cWhere should we eat?\u201d Tap to vote.");
  });

  it("names an asker never seen in the room as no longer in it", () => {
    expect(say("chat.pollOpened", { nickname: null, question: "Tea?" })).toBe(
      "Someone no longer in the room asked the room: \u201cTea?\u201d Tap to vote.",
    );
  });
});

// DIAG(web-keyboard), DIAG(web-session)
describe("the diagnostic records' times", () => {
  const at = new Date(2026, 10, 15, 9, 4, 7, 42).getTime();

  it("shows the time to the millisecond", () => {
    expect(diagClock(at)).toBe("09:04:07.042");
  });

  it("shows a keyboard sample's gap from the one before", () => {
    const sample = {
      atMs: at,
      shownHeight: 500,
      shownOffsetTop: 0,
      shownPageTop: 0,
      shownScale: 1,
      innerHeight: 844,
      clientHeight: 844,
      scrollY: 0,
      frameTop: 0,
      frameBottom: 844,
      hasTextFocus: true,
      focused: { top: 780, bottom: 820 },
      wouldInset: { top: 0, bottom: 0 },
    };
    expect(
      say("debug.keyboard.heading", { sample, previousAtMs: at - 312 }),
    ).toBe("09:04:07.042 (+312 ms) · text field focused: yes");
    expect(say("debug.keyboard.heading", { sample, previousAtMs: null })).toBe(
      "09:04:07.042 · text field focused: yes",
    );
    expect(say("debug.keyboard.focused", { sample })).toBe(
      "focused element top 780, bottom 820",
    );
  });

  it("names the page of a conversation event", () => {
    expect(
      say("debug.session.event", {
        event: { kind: "fell", page: "plain", atMs: at, from: 9, to: 0 },
      }),
    ).toBe(
      "09:04:07.042, plain page (/plain): lines fell from 9 to 0 with no change of room seen",
    );
  });
});

describe("voice notes", () => {
  it("counts a recording in minutes and seconds", () => {
    expect(say("voice.recording", { elapsedMs: 7_200, maxMs: 30_000 })).toBe(
      "Recording 0:07 of 0:30",
    );
    expect(say("voice.play", { durationMs: 61_000 })).toBe(
      "Play voice note, 1:01",
    );
    expect(say("voice.length", { ms: 12_400 })).toBe("0:12");
  });

  it("gives the shortest recording a second", () => {
    expect(say("voice.play", { durationMs: 1 })).toBe("Play voice note, 0:01");
  });

  it("says when another may be sent, or soon when that is not known", () => {
    expect(
      say("voice.notice.limit", { sendLimit: 4, nextAtMs: 1_000 }),
    ).toMatch(/^You've sent 4 .* another at \d{1,2}\D\d{2}/u);
    expect(say("voice.notice.limit", { sendLimit: 4, nextAtMs: null })).toMatch(
      /in a few minutes\.$/u,
    );
  });
});
