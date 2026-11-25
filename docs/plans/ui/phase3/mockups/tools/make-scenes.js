/*
 * Writes ../shared/scenes.js: every scene as plain data, with every time,
 * id and key written out. Run with `node tools/make-scenes.js` from the
 * mockups folder. The pages never run this; they load the file it writes.
 *
 * It is deterministic: the same script writes the same bytes, so the data
 * hash on every picture stays the same until a scene is changed here.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "shared", "words.js"), "utf8"), sandbox);
const WORDS = sandbox.window.NICKNAME_WORDS;

// ---- fixed clock and server run ------------------------------------------
const NOW = 1794674400000; // 2026-11-14 16:40:00 UTC
const SERVER_START = 1794387600000; // 2026-11-11 09:00:00 UTC, before the old room began
const at = (h, m, s) => Date.UTC(2026, 10, 14, h, m, s);

// ---- a deterministic random source, for tokens and the room of 200 -------
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20261114);
const TOKEN_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-";
function token() {
  // TOKEN_LENGTH is 22 in apps/mobile/src/lib/random.ts.
  let out = "";
  for (let i = 0; i < 22; i += 1) out += TOKEN_CHARS[Math.floor(rand() * 64)];
  return out;
}
let messageCounter = 400;
const messageId = () => `${SERVER_START}-${(messageCounter += 1)}`;
const roomId = (counter) => `${SERVER_START}-${counter}`;
const keyNumber = (key) => Number(key.slice(1));
const byKey = (a, b) => keyNumber(a.memberKey) - keyNumber(b.memberKey);
const clone = (value) => JSON.parse(JSON.stringify(value));

// ---- the busy room ---------------------------------------------------------
const READER = "m14";
const BUSY_ROOM = roomId(37);
const BUSY_BEGAN = at(16, 2, 10);
const busyMembers = [
  ["m3", "Breezy Falcon", true],
  ["m5", "Calm Heron", true],
  ["m8", "Jaunty Lemur", true],
  ["m9", "Zippy Gecko", true],
  ["m11", "Mellow Capybara", true],
  ["m12", "Quirky Narwhal", true],
  ["m14", "Curious Otter", true],
  ["m17", "Sunny Kestrel", true],
  ["m19", "Gentle Ibex", true],
  ["m22", "Plucky Wombat", true],
  ["m25", "Steady Puffin", false], // the one member away
  ["m27", "Whimsical Tapir", true],
].map(([memberKey, nickname, isLive]) => ({ memberKey, nickname, isLive }));

const LONG_400 =
  "ok so for anyone who hasn't been before: the best spot is the steps by the fountain, not the lawn. " +
  "the lawn fills up first because it's closest to the food trucks, but you can't see the top half of the " +
  "library wall from there and that's where most of the projection happens. also bring a jacket, it gets " +
  "cold fast once the sun's down, and the hot chocolate stand always runs out by about seven, so go early.";

const TOO_LONG_TEXT =
  "ok I'm writing this down before I forget because last year was chaos: if we get separated, the meeting " +
  "point is the bike racks behind the hot chocolate stand, not the fountain, because the fountain is where " +
  "everyone says to meet and you can't find anyone there. if your phone dies, stay at the bike racks until " +
  "half eight. the drumline usually walks through the crowd near the end so don't stand on the path or " +
  "you'll get swept along with them. the last bus from the main road is at 22:40 and it fills up, so leave " +
  "by 22:20 if you need it. and someone please remember the spare battery this time, I mean it, every year.";

// [sender, h, m, s, text]
const BUSY_SCRIPT = [
  ["m3", 16, 21, 4, "anyone else here for the light show thing?"],
  ["m11", 16, 21, 39, "yes!! been here since 4"],
  ["m14", 16, 22, 2, "same, came straight from practice"],
  ["m17", 16, 23, 15, "is it actually starting at 5 or is that a rumour"],
  ["m8", 16, 23, 48, "5:30 i think"],
  ["m8", 16, 23, 55, "they were still testing the projectors on the library wall"],
  ["m8", 16, 24, 1, "it looked amazing even half working"],
  ["m22", 16, 25, 30, "lineup is here https://citylights.example.org/programme"],
  ["m3", 16, 26, 12, "oh they've got the drumline at 6"],
  ["m14", 16, 26, 40, "wait the school drumline?"],
  ["m3", 16, 26, 51, "yeah ours"],
  ["m11", 16, 28, 33, LONG_400],
  ["m17", 16, 29, 2, "legend"],
  ["m14", 16, 29, 20, "the fountain steps it is"],
  ["m22", 16, 31, 5, "are the food trucks open yet"],
  ["m8", 16, 31, 40, "the dumpling one is"],
  ["m17", 16, 32, 3, "queue is already huge"],
  ["m3", 16, 34, 18, "someone save me a spot on the steps pls"],
  ["m11", 16, 34, 41, "got you, left side"],
  ["m14", 16, 35, 9, "where's the hot chocolate stand"],
  ["m22", 16, 35, 37, "behind the bike racks"],
  ["m17", 16, 36, 52, "omw"],
  ["m8", 16, 38, 26, "projectors are on!!"],
  ["m3", 16, 39, 11, "it's starting early??"],
];
const PENDING_TEXT = "coming over now, save me a step too";

function delivered(roomIdValue, members, you, sender, sentAtMs, text, nicknameAtSend) {
  const member = members.find((m) => m.memberKey === sender);
  return {
    kind: "delivered",
    isOwn: sender === you,
    message: {
      id: messageId(),
      sentAtMs,
      roomId: roomIdValue,
      memberKey: sender,
      nickname: nicknameAtSend ?? member.nickname,
      text,
      token: token(),
    },
  };
}
const busyDelivered = BUSY_SCRIPT.map(([sender, h, m, s, text]) =>
  delivered(BUSY_ROOM, busyMembers, READER, sender, at(h, m, s), text),
);
const busyPendingLine = { kind: "pending", token: token(), text: PENDING_TEXT };
const busyPendingDelivered = delivered(BUSY_ROOM, busyMembers, READER, READER, at(16, 39, 58), PENDING_TEXT);

const seenOf = (members, extra = {}) => {
  const seen = { ...extra };
  for (const m of members) seen[m.memberKey] = m.nickname;
  return seen;
};

// ---- what the app does not hold today -------------------------------------
const NOT_HELD = {
  ownLineTime: {
    fact: "A time on the reader's own unsent line (sending, sent, refused, not delivered).",
    wouldTake: "The message log keeping the time each own line was made; it keeps none today (apps/mobile/src/lib/messageLog.ts).",
  },
  arrivalsAsLines: {
    fact: "Arrivals and departures kept as lasting lines in the conversation.",
    wouldTake: "The message log holding event lines made from each room state's arrived and left; the phone is told them and keeps nothing.",
  },
  whichRoomMerged: {
    fact: "Which room merged in, and which arrivals came with it.",
    wouldTake: "A protocol change: the phone is told only how many rooms ended into this one (roomsEndedInto).",
  },
  newBelow: {
    fact: "How many messages arrived below while the reader was reading older ones.",
    wouldTake: "The list following the reader's scroll position and counting; today every new message scrolls the list to its end.",
  },
  changesLeft: {
    fact: "How many name changes are left in this room.",
    wouldTake: "A protocol change: only the server counts them (NICKNAME_CHANGES_PER_ROOM, 3). The mockups give it as model.another.changesLeft.",
  },
  roomAge: {
    fact: "How long the room has existed, in words (model.room.ageText).",
    wouldTake: "A sentence of the app's own and the phone's clock; the app shows only the time the room began.",
  },
  nearestGroup: {
    fact: "Whether there is a room in the next area over, by squares of about 3 km, never a distance or a direction (model.nearest).",
    wouldTake: "The owner's decision of 2026-11-14, not built: nothing in the app or the server works it out.",
  },
  roomName: {
    fact: "A name for the room (model.room.name): a call sign, a word of the radio alphabet and a number from 1 to 99 other than 69 and 88.",
    wouldTake: "A room has no name today: the server would give one with the room. The scheme is the owner's (2026-11-14); the ten words and the numbers left out are the lead's default.",
  },
  mergeJoins: {
    fact: "A merge that joins: everyone keeps the conversation on their screen and it carries on, with one line marking the moment (model.ui.mergeAfterKey, model.merge).",
    wouldTake: "None of it is built: today the absorbed room's members are moved into another room and lose their conversation, and the phone is not told which room joined which.",
  },
  whoseNameChanged: {
    fact: "Whose name changed, and what it was before.",
    wouldTake: "The screen comparing each room state's names with the last; a change arrives as reason members with nobody arrived or left.",
  },
  lookingOrReporting: {
    fact: "Whether the phone is still looking for its position or has found it and its first report is on its way.",
    wouldTake: "The position keeper telling the two apart; its status stays starting until the first report ends (apps/mobile/src/lib/positionKeeper.ts).",
  },
  aboutToMove: {
    fact: "That the reader is about to be moved to another room, and since when.",
    wouldTake: "A protocol change: only the server knows a member is held (spec 002 rule 6e).",
  },
  reachedHowMany: {
    fact: "How many members a message actually reached.",
    wouldTake: "A protocol change: the server does not say how many connected members it delivered to.",
  },
  lengthLeft: {
    fact: "How many characters are left before the 500-character limit.",
    wouldTake: "The app holding the server's MAX_MESSAGE_LENGTH; today it learns of the limit only from a refusal.",
  },
  whyNotDelivered: {
    fact: "Whether a message marked not delivered did reach the room.",
    wouldTake: "Nothing the app can know: no answer came in time, and the delivered copy, if it comes, replaces the line.",
  },
  beforeLocation: {
    fact: "A step that says what the app does before the system's location question is asked.",
    wouldTake: "The app showing this step first; today the position keeper asks for the permission at once when the chat screen opens (apps/mobile/src/lib/positionKeeper.ts, open).",
  },
  retry: {
    fact: "Trying a failed message again, on the message itself.",
    wouldTake: "The app sending the line's text again with a new token; today a failed line stays as it is and nothing sends it again.",
  },
  openSettings: {
    fact: "A way from the app to the phone's settings after location was refused.",
    wouldTake: "The app opening the system's settings page; today it has no control for it.",
  },
  useHere: {
    fact: "A control that takes the app back here after it was opened somewhere else.",
    wouldTake: "The app reconnecting on a press; today it stops for good and the person must reload it.",
  },
  cueNumber: {
    fact: "A cue number given by the server with each name.",
    wouldTake: "A protocol change: the server giving each member a number with their name, never twice in a room while a free one is left, and keeping the numbers given in each room as it keeps the names.",
  },
  previousRoom: {
    fact: "That the person had another room before this state, and their name in it.",
    wouldTake: "The app keeping the room state it held when the new one arrives; today the screen keeps only the newest.",
  },
};
const notHeld = (...names) => names.map((name) => ({ name, ...NOT_HELD[name] }));

// ---- scene builders ---------------------------------------------------------
const NO_ANOTHER = { mayPress: false, asking: false, noMoreHere: false, lastOutcome: null };
const ANOTHER_OK = { mayPress: true, asking: false, noMoreHere: false, lastOutcome: null };

function scene(fields) {
  return {
    name: fields.name,
    about: fields.about,
    nowMs: fields.nowMs ?? NOW,
    connection: fields.connection ?? "connected",
    report: fields.report ?? { kind: "reported" },
    roomState: fields.roomState ?? null,
    seenNicknames: fields.seenNicknames ?? {},
    lines: fields.lines ?? [],
    anotherName: fields.anotherName ?? NO_ANOTHER,
    draft: fields.draft ?? "",
    isKeyboardOpen: fields.isKeyboardOpen ?? false,
    namesBeyondTodaysLists: fields.namesBeyondTodaysLists ?? [],
    notHeldToday: fields.notHeldToday ?? [],
    ui: { step: null, open: null, readingOlder: null, nameJustChanged: false, mergeAfterKey: null, ...(fields.ui ?? {}) },
    // How the reader's room came out of a merge that joins: null, "joinedYours"
    // (a room joined the reader's) or "joinedOlder" (the reader's room joined an older one).
    merge: fields.merge ?? null,
    // How many messages the phone has dropped from the front of this
    // conversation since the reader joined it (the log keeps the newest 300).
    droppedBefore: fields.droppedBefore ?? 0,
    previous: fields.previous ?? null,
  };
}
const PREVIOUS_BUSY = { roomId: BUSY_ROOM, readerNickname: "Curious Otter" };

function state(reason, room, reachM, changes = {}) {
  return {
    reason,
    you: READER,
    room,
    arrived: changes.arrived ?? [],
    left: changes.left ?? [],
    roomsEndedInto: changes.roomsEndedInto ?? 0,
    reachM,
  };
}
const room = (id, beganAtMs, members) => ({ id, beganAtMs, members: [...members].sort(byKey) });

function busy(fields) {
  const members = fields.members ?? busyMembers;
  return scene({
    roomState: fields.roomState ?? state("reply", room(BUSY_ROOM, BUSY_BEGAN, members), 150),
    seenNicknames: fields.seenNicknames ?? seenOf(members),
    lines: fields.lines ?? [...clone(busyDelivered), clone(busyPendingLine)],
    anotherName: ANOTHER_OK,
    notHeldToday: notHeld("ownLineTime", "newBelow", "reachedHowMany", "lengthLeft"),
    ...fields,
  });
}
const busySettled = () => [...clone(busyDelivered), clone(busyPendingDelivered)];

// ---- the room of 200 --------------------------------------------------------
function bigRoom() {
  const keys = new Set([READER]);
  while (keys.size < 200) keys.add(`m${1 + Math.floor(rand() * 320)}`);
  const names = new Set(["Daring Pangolin"]);
  const members = [...keys].map((memberKey) => {
    let nickname;
    if (memberKey === READER) nickname = "Daring Pangolin";
    do {
      nickname ??= `${WORDS.adjectives[Math.floor(rand() * WORDS.adjectives.length)]} ${WORDS.animals[Math.floor(rand() * WORDS.animals.length)]}`;
      if (names.has(nickname) && memberKey !== READER) nickname = undefined;
    } while (nickname === undefined);
    names.add(nickname);
    return { memberKey, nickname, isLive: memberKey === READER ? true : rand() > 0.17 };
  });
  members.sort(byKey);
  const id = roomId(12);
  const talkers = members.filter((m) => m.isLive && m.memberKey !== READER).slice(0, 60);
  const pool = [
    "WHERE is the stage", "this is so loud", "can anyone see the front", "the bass is shaking my phone",
    "who's by the big screen", "omg", "lost my friend near the merch tent, blue hoodie, anyone?",
    "the queue for water is shorter on the left", "best night", "they're doing the encore",
    "my ears", "anyone got a charger", "the lights!!!", "is this the last song?", "nah one more",
    "LET'S GO", "found her!! thanks", "battery at 4%", "this crowd is huge", "can't move lol",
    "meet at the gate after?", "the drummer is unreal", "hold on what time is it", "nearly quarter to five",
    "someone dropped keys by the barrier", "ok which way is out", "follow the green signs",
    "the last bus is at 22:40", "worth it", "brb food",
  ];
  const lines = [];
  let t = at(16, 36, 2);
  for (let i = 0; i < 42; i += 1) {
    t += 2000 + Math.floor(rand() * 4000);
    const isOwn = i === 17 || i === 33;
    const sender = isOwn ? members.find((m) => m.memberKey === READER) : talkers[Math.floor(rand() * talkers.length)];
    const text = isOwn ? (i === 17 ? "anyone near the sound desk?" : "same, see you at the gate") : pool[Math.floor(rand() * pool.length)];
    lines.push(delivered(id, members, READER, sender.memberKey, t, text));
  }
  return { id, members, lines };
}

// ---- the scenes --------------------------------------------------------------
const quietRoom = room(roomId(41), at(16, 39, 40), [
  { memberKey: "m14", nickname: "Curious Otter", isLive: true },
  { memberKey: "m6", nickname: "Lucky Heron", isLive: true },
]);

const longRoomMembers = [
  { memberKey: "m14", nickname: "Curious Otter", isLive: true },
  { memberKey: "m21", nickname: "Antidisestablishmentarian Hippopotamus 2", isLive: true },
  { memberKey: "m23", nickname: "Mellow Otter 2", isLive: true },
  { memberKey: "m26", nickname: "Mellow Otter", isLive: false },
];
const longRoom = room(roomId(39), at(16, 20, 30), longRoomMembers);
// In long-names the reader is the member with the 40-character name.
const LONG_READER = "m21";
const longLines = [
  ["m21", 16, 31, 3, "is anyone else waiting for the 47"],
  ["m23", 16, 31, 40, "yes, it's late again"],
  ["m26", 16, 33, 12, "it said 4 minutes ten minutes ago"],
  ["m14", 16, 34, 5, "classic"],
  ["m21", 16, 38, 50, "I can see it at the lights"],
].map(([sender, h, m, s, text]) => delivered(longRoom.id, longRoomMembers, LONG_READER, sender, at(h, m, s), text));

const alonePartner = { memberKey: "m6", nickname: "Lucky Heron" };
const aloneRoom = room(roomId(34), at(15, 58, 20), [{ memberKey: "m14", nickname: "Curious Otter", isLive: true }]);
const aloneBefore = [
  { memberKey: "m6", nickname: "Lucky Heron", isLive: false },
  { memberKey: "m14", nickname: "Curious Otter", isLive: true },
];
const aloneLines = [
  // The partner's last report came just after this last line, about 16:09:40:
  // they stop counting about 16:39:40 (ACTIVE_WINDOW, 30 minutes), and the
  // reader's own hold to "no room" ends about 16:40:45 (ROOM_HOLD, 60 s).
  ["m6", 16, 8, 20, "hi, is this the queue for the library?"],
  ["m14", 16, 8, 50, "think so, it doesn't open till 5"],
  ["m6", 16, 9, 30, "ah ok, I'll come back later then"],
].map(([sender, h, m, s, text]) =>
  delivered(aloneRoom.id, aloneBefore, READER, sender, at(h, m, s), text),
);

const renamed = "Jovial Marten";
const renamedMembers = busyMembers.map((m) => (m.memberKey === READER ? { ...m, nickname: renamed } : m));
const noMoreName = "Wistful Heron";
const noMoreMembers = busyMembers.map((m) => (m.memberKey === READER ? { ...m, nickname: noMoreName } : m));

const arrivedTwo = [
  { memberKey: "m29", nickname: "Earnest Lynx", isLive: true },
  { memberKey: "m30", nickname: "Festive Seal", isLive: true },
];
const changedMembers = [...busyMembers.filter((m) => m.memberKey !== "m22"), ...arrivedTwo].sort(byKey);

const mergedFive = [
  { memberKey: "m4", nickname: "Ardent Toucan", isLive: true },
  { memberKey: "m31", nickname: "Glad Pelican", isLive: true },
  { memberKey: "m33", nickname: "Serene Koala", isLive: true },
  { memberKey: "m34", nickname: "Tireless Ocelot", isLive: false },
  { memberKey: "m36", nickname: "Breezy Dolphin", isLive: true },
];
const mergedMembers = [...busyMembers, ...mergedFive].sort(byKey);

const movedMembers = [
  { memberKey: "m2", nickname: "Kind Starling", isLive: true },
  { memberKey: "m14", nickname: "Brisk Panda", isLive: true },
  { memberKey: "m15", nickname: "Polite Ferret", isLive: true },
  { memberKey: "m38", nickname: "Hopeful Raven", isLive: true },
  { memberKey: "m40", nickname: "Lively Iguana", isLive: false },
  { memberKey: "m41", nickname: "Steady Okapi", isLive: true },
];

const big = bigRoom();

// ---- the old room: three days and four hours old, a slow conversation ------
const OLD_BEGAN = NOW - (3 * 24 + 4) * 3600000;
const oldMembers = [
  { memberKey: "m1", nickname: "Patient Owl", isLive: true },
  { memberKey: "m7", nickname: "Wistful Tapir", isLive: false },
  { memberKey: "m10", nickname: "Quiet Swan", isLive: true },
  { memberKey: "m14", nickname: "Steady Lark", isLive: true },
  { memberKey: "m18", nickname: "Mellow Yak", isLive: false },
];
const oldRoom = room(roomId(3), OLD_BEGAN, oldMembers);
const oldLines = [
  ["m1", 14, 41, 10, "anyone know if the café upstairs is open today"],
  ["m10", 14, 44, 30, "it is, till 6"],
  ["m14", 14, 52, 5, "the window seats are free"],
  // 40 minutes of nothing
  ["m7", 15, 32, 5, "is the wifi down for everyone or just me"],
  ["m1", 15, 36, 40, "just tried, it's down"],
  ["m18", 15, 58, 20, "back up now"],
  // 9 minutes
  ["m10", 16, 7, 20, "they're closing the top floor early"],
  ["m14", 16, 31, 45, "thanks, moving down"],
].map(([sender, h, m, s, text]) => delivered(oldRoom.id, oldMembers, READER, sender, at(h, m, s), text));

// ---- a merge that joins: a room of 5 joins the older busy room --------------
// The five are merged-in's arrivals. Their room began at 16:05; it joined the
// busy room just after 16:36:52. m36 was Calm Heron there, a name the busy room
// already held (m5), so m36 is Breezy Dolphin now.
const ABSORBED_ROOM = roomId(38);
const absorbedBefore = [
  { memberKey: "m4", nickname: "Ardent Toucan", isLive: true },
  { memberKey: "m31", nickname: "Glad Pelican", isLive: true },
  { memberKey: "m33", nickname: "Serene Koala", isLive: true },
  { memberKey: "m34", nickname: "Tireless Ocelot", isLive: false },
  { memberKey: "m36", nickname: "Calm Heron", isLive: true },
];
const absorbedScript = [
  ["m31", 16, 10, 12, "is this the line for the light show"],
  ["m36", 16, 11, 40, "think it's further up by the library"],
  ["m4", 16, 12, 5, "we're on the library side already"],
  ["m33", 16, 14, 30, "can anyone see the stage from here"],
  ["m36", 16, 15, 2, "not really, too many trees"],
  ["m34", 16, 18, 47, "save me a spot, 5 mins"],
  ["m31", 16, 22, 9, "they're testing the projectors"],
  ["m33", 16, 26, 33, "we should move closer to the fountain"],
  ["m4", 16, 29, 51, "lots of people heading that way"],
  ["m36", 16, 34, 20, "ok walking over now"],
];
// The busy room's last line before the merge, and what was said after it.
const MERGE_AFTER = busyDelivered[21];
const joinerLine = delivered(BUSY_ROOM, mergedMembers, READER, "m33", at(16, 37, 40), "hi, we just walked over from the library side");
const afterMerge = [joinerLine, busyDelivered[22], busyDelivered[23]];
function joinedLines(you) {
  const before = absorbedScript.map(([sender, h, m, sec, text]) =>
    delivered(ABSORBED_ROOM, absorbedBefore, you, sender, at(h, m, sec), text),
  );
  const after = clone(afterMerge).map((line) => ({ ...line, isOwn: line.message.memberKey === you }));
  return { lines: [...before, ...after], mergeAfterKey: before[before.length - 1].message.id };
}
const joinedOlder = joinedLines("m33");
const joinedOlderRenamed = joinedLines("m36");
const olderLines = big.lines.filter((line) => !(line.isOwn && line.message.text === "same, see you at the gate"));
// One name per room id, the same in every scene of the room: a call sign, a
// word of the radio alphabet and a number from 1 to 99 other than 69 and 88
// (the owner's scheme, 2026-11-14; the ten words and the two numbers left out
// are the lead's default, in ../words.md).
const ROOM_NAMES = {
  [roomId(3)]: "Tango 3",
  [roomId(12)]: "Echo 24",
  [roomId(31)]: "Foxtrot 42",
  [roomId(34)]: "Alfa 5",
  [roomId(37)]: "Kilo 7",
  [roomId(38)]: "Bravo 16",
  [roomId(39)]: "Delta 61",
  [roomId(41)]: "Golf 9",
};

const failedLines = [
  ...clone(busyDelivered),
  { kind: "refused", token: token(), text: TOO_LONG_TEXT, code: "TOO_LONG" },
  { kind: "notDelivered", token: token(), text: "is the drumline before or after the projections?" },
];

const SCENES = [
  scene({
    name: "before-location",
    about: "The first open, before the system's location question has been asked.",
    report: { kind: "starting" },
    ui: { step: "beforeLocation" },
    notHeldToday: notHeld("beforeLocation"),
  }),
  scene({
    name: "finding-position",
    about: "Just opened: the connection is still opening and the app is looking for its position.",
    connection: "reconnecting",
    report: { kind: "starting" },
    notHeldToday: notHeld("lookingOrReporting"),
  }),
  scene({
    name: "permission-refused",
    about: "The person refused the location permission, so no report can go.",
    report: { kind: "permissionRefused" },
    notHeldToday: notHeld("openSettings"),
  }),
  scene({
    name: "no-position",
    about: "The phone could not find its position; the app keeps trying by itself.",
    report: { kind: "unavailable" },
  }),
  scene({
    name: "finding-room",
    about: "Connected and the first report is on its way; no room state has come yet. The app shows this exactly as it shows finding-position, apart from the connection.",
    report: { kind: "starting" },
    notHeldToday: notHeld("lookingOrReporting"),
  }),
  scene({
    name: "no-room",
    about: "Told there is no room: nobody with the app is near.",
    roomState: state("reply", null, null),
  }),
  scene({
    name: "quiet-two",
    about: "Just entered a room of 2 that began 20 seconds ago; nothing said yet.",
    roomState: state("entered", quietRoom, 50),
    seenNicknames: seenOf(quietRoom.members),
    anotherName: ANOTHER_OK,
  }),
  scene({
    name: "old-room",
    about: "A room of 5 that began three days and four hours ago, with a slow conversation: eight messages over two hours, with a 40-minute and a 9-minute silence.",
    roomState: state("reply", oldRoom, 100),
    seenNicknames: seenOf(oldMembers),
    lines: oldLines,
    anotherName: ANOTHER_OK,
  }),
  busy({
    name: "busy-twelve",
    about: "A room of 12, one of them away, with 25 messages among six members; the reader's last message is still on its way.",
  }),
  busy({
    name: "busy-twelve-older",
    about: "The busy room with the person scrolled back: the first eight messages are in view, and three arrived below.",
    lines: clone(busyDelivered),
    ui: {
      readingOlder: {
        newBelow: 3,
        lastSeenKey: busyDelivered[20].message.id,
        firstKeyInView: busyDelivered[0].message.id,
        lastKeyInView: busyDelivered[7].message.id,
      },
    },
    notHeldToday: notHeld("newBelow"),
  }),
  busy({
    name: "busy-twelve-failed",
    about: "The same room: the reader's last two messages were refused as too long and not delivered.",
    lines: failedLines,
    notHeldToday: notHeld("ownLineTime", "lengthLeft", "whyNotDelivered", "retry"),
  }),
  scene({
    name: "two-hundred",
    about: "A room of 200 at the size cap (1 km or more), with a fast conversation among many members.",
    roomState: state("reply", room(big.id, at(8, 10, 0), big.members), 1000),
    seenNicknames: seenOf(big.members),
    lines: big.lines,
    anotherName: ANOTHER_OK,
    notHeldToday: notHeld("newBelow", "reachedHowMany"),
  }),
  scene({
    name: "reading-older",
    about: "The room of 200: the person is reading older messages while 14 arrived below.",
    roomState: state("reply", room(big.id, at(8, 10, 0), big.members), 1000),
    seenNicknames: seenOf(big.members),
    // The room of 200 a little earlier than two-hundred: before the reader's
    // second message, so none of the 14 below the last one seen is their own.
    lines: olderLines,
    anotherName: ANOTHER_OK,
    ui: {
      readingOlder: {
        newBelow: 14,
        lastSeenKey: olderLines[olderLines.length - 15].message.id,
        firstKeyInView: olderLines[olderLines.length - 22].message.id,
        lastKeyInView: olderLines[olderLines.length - 15].message.id,
      },
    },
    notHeldToday: notHeld("newBelow"),
  }),
  scene({
    name: "members-open",
    about: "The room of 200 with the full list of members open over the page.",
    roomState: state("reply", room(big.id, at(8, 10, 0), big.members), 1000),
    seenNicknames: seenOf(big.members),
    lines: big.lines,
    anotherName: ANOTHER_OK,
    ui: { open: "members" },
  }),
  busy({
    name: "people-changed",
    about: "The busy room just after two people arrived and one who had spoken left; the server accepted the reader's last message, but its copy never came back to this phone.",
    roomState: state("members", room(BUSY_ROOM, BUSY_BEGAN, changedMembers), 200, {
      arrived: ["m29", "m30"],
      left: ["m22"],
    }),
    members: changedMembers,
    seenNicknames: seenOf(changedMembers, { m22: "Plucky Wombat" }),
    lines: [...clone(busyDelivered), { kind: "sent", token: busyPendingLine.token, text: PENDING_TEXT }],
    notHeldToday: notHeld("arrivalsAsLines"),
  }),
  busy({
    name: "merged-in",
    about: "The busy room just after a room of five joined it: the conversation carries on, and one of the five has already spoken.",
    roomState: state("members", room(BUSY_ROOM, BUSY_BEGAN, mergedMembers), 250, {
      arrived: mergedFive.map((m) => m.memberKey),
      roomsEndedInto: 1,
    }),
    members: mergedMembers,
    seenNicknames: seenOf(mergedMembers),
    lines: [...clone(busyDelivered.slice(0, 22)), ...clone(afterMerge)],
    merge: "joinedYours",
    ui: { mergeAfterKey: MERGE_AFTER.message.id },
    notHeldToday: notHeld("arrivalsAsLines", "whichRoomMerged", "mergeJoins"),
  }),
  busy({
    name: "joined-older",
    about: "The same merge seen from the room of five: their conversation carries on in the older busy room, which they joined; one of them had a name already taken there and has a new one.",
    roomState: { ...state("entered", room(BUSY_ROOM, BUSY_BEGAN, mergedMembers), 200), you: "m33" },
    members: mergedMembers,
    seenNicknames: seenOf(mergedMembers),
    lines: joinedOlder.lines,
    merge: "joinedOlder",
    previous: { roomId: ABSORBED_ROOM, readerNickname: "Serene Koala" },
    ui: { mergeAfterKey: joinedOlder.mergeAfterKey },
    notHeldToday: notHeld("mergeJoins", "previousRoom"),
  }),
  busy({
    name: "joined-older-renamed",
    about: "The same, seen by the one whose name was already taken in the older room: they were Calm Heron and are Breezy Dolphin now.",
    roomState: { ...state("entered", room(BUSY_ROOM, BUSY_BEGAN, mergedMembers), 200), you: "m36" },
    members: mergedMembers,
    seenNicknames: seenOf(mergedMembers),
    lines: joinedOlderRenamed.lines,
    merge: "joinedOlder",
    previous: { roomId: ABSORBED_ROOM, readerNickname: "Calm Heron" },
    ui: { mergeAfterKey: joinedOlderRenamed.mergeAfterKey },
    notHeldToday: notHeld("mergeJoins", "previousRoom", "whoseNameChanged"),
  }),
  scene({
    name: "moved",
    about: "Just moved to another room: a new room of 6, a new name for the reader, no messages yet.",
    roomState: state("entered", room(roomId(31), at(15, 47, 30), movedMembers), 100),
    seenNicknames: seenOf(movedMembers),
    anotherName: ANOTHER_OK,
    previous: PREVIOUS_BUSY,
    notHeldToday: notHeld("aboutToMove", "previousRoom"),
  }),
  scene({
    name: "moved-typing",
    about: "Moved to another room while writing: the keyboard is open and the half-written message is kept across the change.",
    roomState: state("entered", room(roomId(31), at(15, 47, 30), movedMembers), 100),
    seenNicknames: seenOf(movedMembers),
    anotherName: ANOTHER_OK,
    draft: "wait which side of the fountain are",
    isKeyboardOpen: true,
    previous: PREVIOUS_BUSY,
    notHeldToday: notHeld("aboutToMove", "previousRoom"),
  }),
  scene({
    name: "left-alone",
    about: "The other member closed the app half an hour ago and has just stopped counting; the reader is alone in the room for about a minute, and what was said stays.",
    roomState: state("members", aloneRoom, null, { left: ["m6"] }),
    seenNicknames: seenOf(aloneRoom.members, { m6: alonePartner.nickname }),
    lines: aloneLines,
    anotherName: ANOTHER_OK,
    notHeldToday: notHeld("arrivalsAsLines"),
  }),
  scene({
    name: "no-room-again",
    about: "The reader was in a room and is now told they have none; the conversation has gone with it.",
    roomState: state("left", null, null),
    previous: PREVIOUS_BUSY,
    notHeldToday: notHeld("previousRoom"),
  }),
  busy({
    name: "name-changed",
    about: "The busy room just after the reader took another name; their earlier messages show the new one.",
    roomState: state("members", room(BUSY_ROOM, BUSY_BEGAN, renamedMembers), 150),
    members: renamedMembers,
    seenNicknames: seenOf(renamedMembers),
    lines: busySettled(),
    ui: { nameJustChanged: true },
    notHeldToday: notHeld("changesLeft", "whoseNameChanged"),
  }),
  busy({
    name: "name-no-more",
    about: "The reader asked for another name once too often in this room.",
    roomState: state("reply", room(BUSY_ROOM, BUSY_BEGAN, noMoreMembers), 150),
    members: noMoreMembers,
    seenNicknames: seenOf(noMoreMembers),
    lines: busySettled(),
    anotherName: { mayPress: false, asking: false, noMoreHere: true, lastOutcome: "NO_MORE" },
    notHeldToday: notHeld("changesLeft"),
  }),
  busy({
    name: "name-asking",
    about: "A request for another name is on its way.",
    lines: busySettled(),
    anotherName: { mayPress: false, asking: true, noMoreHere: false, lastOutcome: null },
    notHeldToday: notHeld("changesLeft"),
  }),
  busy({
    name: "name-open",
    about: "The busy room with the person's own name opened, with the way to take another.",
    lines: busySettled(),
    ui: { open: "name" },
    notHeldToday: notHeld("changesLeft"),
  }),
  scene({
    name: "long-names",
    about: "A room of 4 whose names include one of 40 characters, the reader's own, and two with a number. These names are longer than today's word lists make; they are here to test the layout.",
    roomState: { ...state("reply", longRoom, 100), you: LONG_READER },
    seenNicknames: seenOf(longRoomMembers),
    lines: longLines,
    anotherName: ANOTHER_OK,
    namesBeyondTodaysLists: ["Antidisestablishmentarian Hippopotamus 2"],
  }),
  busy({
    name: "reconnecting",
    about: "The connection dropped and is coming back; the room is still known.",
    connection: "reconnecting",
  }),
  busy({
    name: "offline",
    about: "The server cannot be reached; the last report and the last message got no answer.",
    connection: "offline",
    report: { kind: "notDelivered" },
    lines: [...clone(busyDelivered), { kind: "notDelivered", token: busyPendingLine.token, text: PENDING_TEXT }],
    notHeldToday: notHeld("ownLineTime", "newBelow", "reachedHowMany", "lengthLeft", "whyNotDelivered", "retry"),
  }),
  busy({
    name: "replaced",
    about: "The app was opened somewhere else with the same identity; nothing can be sent from here, and the last room stays on screen.",
    connection: "replaced",
    report: { kind: "stopped" },
    lines: [...clone(busyDelivered), { kind: "notDelivered", token: busyPendingLine.token, text: PENDING_TEXT }],
    anotherName: NO_ANOTHER,
    notHeldToday: notHeld("ownLineTime", "newBelow", "reachedHowMany", "lengthLeft", "whyNotDelivered", "useHere"),
  }),
  busy({
    name: "report-unanswered",
    about: "Connected, but the server did not answer the last position report.",
    report: { kind: "notDelivered" },
    lines: busySettled(),
  }),
  busy({
    name: "keyboard-open",
    about: "The busy room with the keyboard open and half a message typed.",
    lines: busySettled(),
    draft: "did anyone see where the drum",
    isKeyboardOpen: true,
  }),
];

// ---- a long conversation: the busy room three hours on ----------------------
// Made last, with a random source of its own, so that no other scene's ids or
// tokens change. 512 messages since the reader joined: the busy room's own 24,
// then 488 more among the same six speakers until 19:39:30, with silences of
// 40, 25 and 12 minutes among the newest 300. The phone keeps the newest 300
// (MAX_LOG_ENTRIES) and has dropped the first 212.
const LONG_NOW = at(19, 40, 0);
const longRand = mulberry32(19401114);
const pick = (list) => list[Math.floor(longRand() * list.length)];
function longToken() {
  let out = "";
  for (let i = 0; i < 22; i += 1) out += TOKEN_CHARS[Math.floor(longRand() * 64)];
  return out;
}
const LONG_SPEAKERS = ["m3", "m8", "m11", "m14", "m17", "m22"];
const EVENING_LINES = [
  "the drumline is so good this year", "who's still by the fountain", "lol", "same", "ok",
  "has anyone seen the projection on the clock tower", "that was unreal", "my feet hurt",
  "anyone want to split chips", "the queue for the dumpling truck is finally short",
  "they're doing the encore", "can't hear anything over the drums", "omw back",
  "the light thing on the library just turned into fish??", "ahaha yes", "I'm by the bike racks",
  "battery at 9%", "does anyone have a charger", "found a bench on the left side",
  "they just announced one more show at 8", "8 or 8:30?", "8:30 I think", "worth staying",
  "it's getting cold", "hot chocolate stand is open again", "it ran out last year by 7",
  "who took the photo of the drummer", "send it", "that's so good", "brb",
  "lost my friends, anyone seen a red scarf", "yeah she's by the steps", "thanks!!",
  "is the last bus still 22:40", "yes, from the main road", "I'm leaving at 9", "same",
  "this was the best one", "the projector guy waved at us", "can't believe it's nearly 8",
  "look up, the tower", "whoa", "ok that was the best part", "anyone near the gate",
  "I'm going to get food, want anything", "dumplings please", "x2", "on it",
];
const LONG_EXTRA = [
  "ok so the plan: we stay for the 8:30 show, then walk to the main road together for the bus, because last year half of us missed it",
  "if anyone gets lost, meet by the bike racks behind the hot chocolate stand, not the fountain, everyone says the fountain and then nobody can find anyone",
  "honestly the best bit was when the projection turned the whole library into an aquarium and the drumline started at exactly the same moment, I don't think that was an accident",
];
const LONG_TOTAL = 512;
const LONG_KEPT = 300;
function longConversation() {
  const members = busyMembers;
  const nick = (key) => members.find((m) => m.memberKey === key).nickname;
  const count = LONG_TOTAL - busyDelivered.length;
  const extra = [];
  // Gaps in seconds before each new line; the three long silences fall among the kept 300.
  const silences = { 240: 40 * 60, 330: 25 * 60, 410: 12 * 60 };
  const gaps = [];
  for (let i = 0; i < count; i += 1) gaps.push(silences[i] ?? 3 + Math.floor(longRand() * 40));
  const start = busyDelivered[busyDelivered.length - 1].message.sentAtMs;
  const end = at(19, 39, 30);
  const silent = Object.values(silences).reduce((a, b) => a + b, 0) * 1000;
  const plain = gaps.reduce((a, b) => a + b, 0) * 1000 - silent;
  const scale = (end - start - silent) / plain;
  let t = start;
  let last = "m3";
  for (let i = 0; i < count; i += 1) {
    t += Math.max(1000, Math.round(silences[i] !== undefined ? gaps[i] * 1000 : gaps[i] * 1000 * scale));
    if (i === count - 1) t = end;
    // A run now and then: the same speaker again.
    let sender = longRand() < 0.3 ? last : pick(LONG_SPEAKERS);
    // The last six lines are others', so a reader scrolled back has them below.
    if (i >= count - 6 && sender === READER) sender = "m8";
    last = sender;
    const text = longRand() < 0.04 ? pick(LONG_EXTRA) : pick(EVENING_LINES);
    extra.push({
      kind: "delivered",
      isOwn: sender === READER,
      message: { id: messageId(), sentAtMs: t, roomId: BUSY_ROOM, memberKey: sender, nickname: nick(sender), text, token: longToken() },
    });
  }
  return [...clone(busyDelivered), ...extra];
}
const allEvening = longConversation();
const eveningLines = allEvening.slice(LONG_TOTAL - LONG_KEPT);
const ninetyNine = clone(allEvening.slice(0, 99));
const longNotHeld = {
  dropped: {
    fact: "How many messages were dropped from the front of the conversation (model.messagesDroppedBefore): the app keeps the newest 300 and drops the rest without a word.",
    wouldTake: "The message log counting what it dropped (apps/mobile/src/lib/messageLog.ts, MAX_LOG_ENTRIES); today nothing counts them.",
  },
};
const longScenes = [
  scene({
    name: "evening-ninety-nine",
    about: "The busy room at its 99th message, about an hour on; the reader is at the newest, and nothing has been dropped.",
    nowMs: ninetyNine[98].message.sentAtMs + 20000,
    roomState: state("reply", room(BUSY_ROOM, BUSY_BEGAN, busyMembers), 150),
    seenNicknames: seenOf(busyMembers),
    lines: ninetyNine,
    anotherName: ANOTHER_OK,
    notHeldToday: notHeld("reachedHowMany"),
  }),
  scene({
    name: "long-conversation",
    about: "The busy room three hours on: 512 messages since the reader joined, the newest 300 kept, the most the app keeps, and 212 dropped before them; the reader is at the newest.",
    nowMs: LONG_NOW,
    roomState: state("reply", room(BUSY_ROOM, BUSY_BEGAN, busyMembers), 150),
    seenNicknames: seenOf(busyMembers),
    lines: clone(eveningLines),
    droppedBefore: LONG_TOTAL - LONG_KEPT,
    anotherName: ANOTHER_OK,
    notHeldToday: [...notHeld("reachedHowMany"), { name: "dropped", ...longNotHeld.dropped }],
  }),
  scene({
    name: "long-conversation-older",
    about: "The same long conversation with the reader scrolled back so that the view ends at the 117th kept message, while six new ones arrived below.",
    nowMs: LONG_NOW,
    roomState: state("reply", room(BUSY_ROOM, BUSY_BEGAN, busyMembers), 150),
    seenNicknames: seenOf(busyMembers),
    lines: clone(eveningLines),
    droppedBefore: LONG_TOTAL - LONG_KEPT,
    anotherName: ANOTHER_OK,
    ui: {
      readingOlder: {
        newBelow: 6,
        lastSeenKey: eveningLines[293].message.id,
        firstKeyInView: eveningLines[109].message.id,
        lastKeyInView: eveningLines[116].message.id,
      },
    },
    notHeldToday: [...notHeld("newBelow"), { name: "dropped", ...longNotHeld.dropped }],
  }),
];
SCENES.splice(SCENES.findIndex((x) => x.name === "busy-twelve-older") + 1, 0, ...longScenes);

// ---- cue numbers (the lead's call, 2026-11-14) -------------------------------
// The server gives each member a cue number with their name, the lowest one
// nobody in the room holds. The first scene of a room numbers its members and
// the people it has seen, in member-key order; in a later scene of the same
// room a member already numbered keeps the number, and an arrival takes the
// lowest number nobody in that scene holds.
const cuesByRoom = new Map();
for (const s of SCENES) {
  const r = s.roomState && s.roomState.room;
  if (!r) continue;
  const keys = [...new Set([...r.members.map((m) => m.memberKey), ...Object.keys(s.seenNicknames)])];
  keys.sort((a, b) => keyNumber(a) - keyNumber(b));
  if (!cuesByRoom.has(r.id)) {
    cuesByRoom.set(r.id, { byKey: new Map(keys.map((key, i) => [key, i])) });
  }
  const given = cuesByRoom.get(r.id);
  const cues = {};
  const held = new Set();
  for (const key of keys) {
    if (given.byKey.has(key)) {
      cues[key] = given.byKey.get(key);
      held.add(cues[key]);
    }
  }
  for (const key of keys) {
    if (given.byKey.has(key)) continue;
    let n = 0;
    while (held.has(n)) n += 1;
    cues[key] = n;
    held.add(n);
  }
  s.cues = Object.fromEntries(keys.map((key) => [key, cues[key]]));
  s.notHeldToday = [...s.notHeldToday, ...notHeld("cueNumber")];
}
// Name changes left in the room (NICKNAME_CHANGES_PER_ROOM is 3): one used in
// name-changed, all used in name-no-more; name-asking's request has not landed.
const CHANGES_LEFT = { "name-changed": 2, "name-no-more": 0 };
// The nearest room, for the owner's idea of 2026-11-14; only where there is no room and it could be known.
const NEAREST = { areaKm: 3, isNextArea: true, roomCount: 1 };
for (const s of SCENES) {
  const hasRoom = Boolean(s.roomState && s.roomState.room);
  s.anotherName = { ...s.anotherName, changesLeft: hasRoom ? (CHANGES_LEFT[s.name] ?? 3) : null };
  if (hasRoom) {
    const names = s.notHeldToday.map((n) => n.name);
    s.notHeldToday = [...s.notHeldToday, ...notHeld("roomAge"), ...(names.includes("changesLeft") ? [] : notHeld("changesLeft"))];
  }
  s.nearest = s.name === "no-room" || s.name === "no-room-again" ? { ...NEAREST } : null;
  if (s.nearest) s.notHeldToday = [...s.notHeldToday, ...notHeld("nearestGroup")];
  s.roomName = hasRoom ? ROOM_NAMES[s.roomState.room.id] : null;
  if (hasRoom) s.notHeldToday = [...s.notHeldToday, ...notHeld("roomName")];
}
for (const s of SCENES) {
  if (!s.cues) s.cues = null;
  if (s.previous) {
    // The absorbed room appears in no scene of its own: its five were numbered in key order.
    const before = cuesByRoom.get(s.previous.roomId) ?? { byKey: new Map(absorbedBefore.map((m, i) => [m.memberKey, i])) };
    s.previous = { ...s.previous, readerCue: before.byKey.get(s.roomState.you), name: ROOM_NAMES[s.previous.roomId] };
  }
}

const header = `/*
 * The scenes every direction is drawn from: plain data, in order. Written by
 * tools/make-scenes.js; change that script and run it again rather than
 * editing this file by hand. Every time is a number of epoch milliseconds;
 * nothing reads the real clock. Checked by shared/check-scenes.js.
 */
`;
const body = `window.SCENES = ${JSON.stringify(SCENES, null, 1)};\n`;
fs.writeFileSync(path.join(root, "shared", "scenes.js"), header + body);
console.log(`wrote ${SCENES.length} scenes`);
