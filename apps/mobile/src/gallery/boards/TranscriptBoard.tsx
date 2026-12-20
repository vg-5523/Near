/**
 * The gallery's board for the conversation: messages, silences and marker
 * rows, each drawn by the conversation itself in a box of a phone's width.
 *
 * Every sample is made from a made-up log through the page's own rules for
 * rows and for the foot (`transcriptRows`, `transcriptTail`), as the page
 * makes them, so a row on the board is a row the page can draw: another's
 * run and the reader's, each state of the reader's own line, a long name, a
 * long text, a refused text cut at three lines, the Try again key under a
 * failed line and none while nothing can be sent, "Send to this room" under
 * a line carried from the room left; a silence of every number of
 * ticks; a stretch the phone did not hear, between two lines and at the
 * foot; the three marker lines; a conversation with no message, with one, a
 * dense room, and the longest conversation the phone keeps.
 *
 * Each sample's list scrolls on its own inside the board's scroll view, drawn
 * outside that scroll view's context (`OwnScroll`), so a phone reports no
 * list nested in a scroll view.
 */

import type { ReactNode } from "react";
import { View } from "react-native";
import { AppText } from "../../components/AppText";
import { Transcript } from "../../components/Transcript";
import { SHOW_EVERYTHING } from "../../lib/cussFilter";
import type { Listening } from "../../lib/listening";
import { FIRST_HOLD } from "../../lib/listPlace";
import type { SeenNicknames } from "../../lib/memberList";
import type { LogEntry } from "../../lib/messageLog";
import type { RoomPageActions, TranscriptPart } from "../../lib/roomPage";
import { transcriptRows, transcriptTail } from "../../lib/transcriptRows";
import { GALLERY_SPACE } from "../../theme/parts/gallery";
import { TRANSCRIPT_BOARD } from "../../theme/parts/transcript";
import { themedStyles } from "../../theme/themedStyles";
import { SILENCE } from "../../theme/tokens";
import { OwnScroll } from "../OwnScroll";
import { STILL_FEATURES } from "../galleryScenes";

const ROOM = "1794387600000-12";
const YOU = "m1";
const READER = "Curious Otter";
const START_MS = 1_794_387_600_000;
const SECOND_MS = 1_000;
const MINUTE_MS = 60 * SECOND_MS;

/** The members who write on the board, by key, with made-up names. */
const NAMES: Readonly<Record<string, string>> = {
  m1: READER,
  m2: "Amber Heron",
  m3: "Quiet Lynx",
  m4: "Bold Marigold Wandering Through The Long Afternoon",
  m5: "Late Swift",
};

const SEEN: SeenNicknames = {
  roomId: ROOM,
  roomIds: new Set([ROOM]),
  byKey: new Map(Object.entries(NAMES)),
};

/** Every press on the board does nothing. */
function nothing() {
  // The board has nothing behind its presses.
}

const ACTIONS: RoomPageActions = {
  send: nothing,
  changeDraft: nothing,
  openSheet: nothing,
  closeSheet: nothing,
  askAnotherName: nothing,
  switchFilter: nothing,
  ...STILL_FEATURES,
  goToNewest: nothing,
  noteView: nothing,
  closeCard: nothing,
  tryAgain: nothing,
  openSettings: nothing,
  askLocationAgain: nothing,
  connectHere: nothing,
  goOn: nothing,
  openDebug: nothing,
};

/** A delivered message from `memberKey`, sent `atMs`. */
function said(
  id: string,
  memberKey: string,
  atMs: number,
  text: string,
): LogEntry {
  return {
    kind: "delivered",
    isOwn: memberKey === YOU,
    message: {
      id,
      sentAtMs: atMs,
      roomId: ROOM,
      memberKey,
      nickname: NAMES[memberKey] ?? memberKey,
      text,
      token: `token-${id}`,
    },
  };
}

/** The phone heard everything since it first connected. */
const HEARD: Listening = { hasConnected: true, stretches: [] };

/** A sample's conversation, made as the page makes it, its foot read at `nowMs`. */
function conversationOf(sample: {
  readonly entries: readonly LogEntry[];
  readonly nowMs: number;
  readonly listening?: Listening;
  readonly isDense?: boolean;
  /** Whether a message can go, as while connected; `false` draws no Try again key. */
  readonly canSend?: boolean;
}): TranscriptPart {
  const listening = sample.listening ?? HEARD;
  const rows = transcriptRows({
    entries: sample.entries,
    roomId: ROOM,
    you: YOU,
    readerName: READER,
    seen: SEEN,
    hide: SHOW_EVERYTHING,
    isDense: sample.isDense ?? false,
    listening,
    playing: null,
    cues: null,
    canSend: sample.canSend ?? true,
  });
  return {
    rows,
    tail: transcriptTail({
      entries: sample.entries,
      listening,
      nowMs: sample.nowMs,
    }),
    emptySentence: rows.some((row) => row.kind === "message")
      ? null
      : "chat.noMessages",
    quiet: null,
    pull: FIRST_HOLD.pull,
  };
}

const LONG_TEXT =
  "A long message runs on over several lines, as people write when they have a lot to say about where to meet, what to bring and who is coming along later in the evening, and it wraps at the text's right margin without being cut.";

/** The reader's lines that failed, each with its Try again key but the one refused as too long. */
const FAILED_LINES: readonly LogEntry[] = [
  {
    kind: "notDelivered",
    token: "own-not-delivered",
    text: "Did that go through?",
    roomId: ROOM,
  },
  {
    kind: "refused",
    token: "own-refused",
    code: "TOO_FAST",
    text: LONG_TEXT,
    roomId: ROOM,
  },
  {
    kind: "refused",
    token: "own-too-long",
    code: "TOO_LONG",
    text: "A message the server found too long.",
    roomId: ROOM,
  },
];

/** The room the reader was in before this one, which the carried lines were sent to. */
const ROOM_LEFT = "1794387600000-9";

/** The reader's lines carried from the room left, each with its key to send it to this room, under a line of this room with its Try again. */
const CARRIED_LINES: readonly LogEntry[] = [
  {
    kind: "refused",
    token: "carried-wrong-room",
    code: "WRONG_ROOM",
    text: "Is the café still open?",
    roomId: ROOM_LEFT,
  },
  {
    kind: "refused",
    token: "carried-no-room",
    code: "NO_ROOM",
    text: "Anyone near the bridge?",
    roomId: ROOM_LEFT,
  },
  {
    kind: "notDelivered",
    token: "carried-unanswered",
    text: "I'll wait by the door.",
    roomId: ROOM_LEFT,
  },
  {
    kind: "notDelivered",
    token: "here-unanswered",
    text: "Hello, this room.",
    roomId: ROOM,
  },
];

/** Another's run and the reader's, each state of the reader's own line, a long name, a long text and a refused text. */
const EVERY_KIND = conversationOf({
  entries: [
    said("k1", "m2", START_MS, "Is anyone near the fountain?"),
    said(
      "k2",
      "m2",
      START_MS + 20 * SECOND_MS,
      "I can see the market from here.",
    ),
    said("k3", "m4", START_MS + 40 * SECOND_MS, "On my way."),
    said("k4", "m1", START_MS + 50 * SECOND_MS, "I'm by the steps."),
    said("k5", "m1", START_MS + 55 * SECOND_MS, "Grey coat."),
    said("k6", "m3", START_MS + 60 * SECOND_MS, LONG_TEXT),
    { kind: "sent", token: "own-sent", text: "Coming over now.", roomId: ROOM },
    {
      kind: "pending",
      token: "own-pending",
      text: "Two minutes.",
      roomId: ROOM,
    },
    ...FAILED_LINES,
  ],
  nowMs: START_MS + 70 * SECOND_MS,
});

/** The reader's failed lines while nothing can be sent: no Try again key. */
const FAILED_OFFLINE = conversationOf({
  entries: FAILED_LINES,
  nowMs: START_MS,
  canSend: false,
});

/** Lines carried from the room left, and one of this room. */
const CARRIED = conversationOf({ entries: CARRIED_LINES, nowMs: START_MS });

/** Lines spaced so the silences between them draw 1 to 10 ticks: each gap twice the one before, from `SILENCE.fromMs`. */
const SILENCE_ENTRIES: readonly LogEntry[] = Array.from(
  { length: SILENCE.mostTicks + 1 },
  (_, i) =>
    said(
      `s${String(i)}`,
      i % 2 === 0 ? "m2" : "m5",
      START_MS + (2 ** i - 1) * SILENCE.fromMs,
      i === 0 ? "The first line." : `After a silence of ${String(i)}.`,
    ),
);

const EVERY_SILENCE = conversationOf({
  entries: SILENCE_ENTRIES,
  nowMs:
    START_MS + (2 ** SILENCE.mostTicks - 1) * SILENCE.fromMs + 9 * MINUTE_MS,
});

/** Two lines with a stretch not heard between them, and one from the last line to the present. */
const NOT_HEARD = conversationOf({
  entries: [
    said("h1", "m2", START_MS, "Anyone still here?"),
    said("h2", "m3", START_MS + 2 * MINUTE_MS, "Back now."),
    said("h3", "m1", START_MS + 3 * MINUTE_MS, "Me too."),
  ],
  listening: {
    hasConnected: true,
    stretches: [
      { fromMs: START_MS + MINUTE_MS, toMs: START_MS + MINUTE_MS + 2_000 },
      { fromMs: START_MS + 4 * MINUTE_MS, toMs: null },
    ],
  },
  nowMs: START_MS + 10 * MINUTE_MS,
});

/** The three marker lines of a merge. */
const MARKERS = conversationOf({
  entries: [
    said("j1", "m2", START_MS, "Hello."),
    {
      kind: "marker",
      key: "merged:a",
      marker: { code: "roomJoined", count: 5 },
    },
    said("j2", "m5", START_MS + 10 * SECOND_MS, "Hello, new people."),
    {
      kind: "marker",
      key: "joined:b",
      marker: { code: "joinedOlder", isRenamed: false },
    },
    said("j3", "m3", START_MS + 20 * SECOND_MS, "Welcome."),
    {
      kind: "marker",
      key: "joined:c",
      marker: { code: "joinedOlder", isRenamed: true },
    },
  ],
  nowMs: START_MS + 30 * SECOND_MS,
});

const EMPTY = conversationOf({ entries: [], nowMs: START_MS });

const ONE_LINE = conversationOf({
  entries: [said("o1", "m2", START_MS, "Is this the room by the station?")],
  nowMs: START_MS + 10 * SECOND_MS,
});

const DENSE_KEYS = ["m2", "m3", "m1", "m5", "m4"];

/** A dense room: the name inline, a figure on every row, no time. */
const DENSE = conversationOf({
  entries: [
    ...Array.from({ length: 24 }, (_, i) =>
      said(
        `d${String(i)}`,
        DENSE_KEYS[i % DENSE_KEYS.length] ?? "m2",
        START_MS + i * 7 * SECOND_MS,
        i % 4 === 3 ? LONG_TEXT : `Line ${String(i + 1)} in a crowded room.`,
      ),
    ),
    {
      kind: "pending",
      token: "dense-pending",
      text: "On its way.",
      roomId: ROOM,
    },
    {
      kind: "notDelivered",
      token: "dense-failed",
      text: "Lost on its way.",
      roomId: ROOM,
    },
  ],
  isDense: true,
  nowMs: START_MS + 200 * SECOND_MS,
});

/** The longest conversation the phone keeps: 300 lines in runs of three, with a silence every fiftieth. */
const LONGEST = conversationOf({
  entries: Array.from({ length: 300 }, (_, i) =>
    said(
      `l${String(i)}`,
      DENSE_KEYS[Math.floor(i / 3) % DENSE_KEYS.length] ?? "m2",
      START_MS + i * 10 * SECOND_MS + Math.floor(i / 50) * 10 * MINUTE_MS,
      i % 7 === 6 ? LONG_TEXT : `Line ${String(i + 1)} of the evening.`,
    ),
  ),
  nowMs: START_MS + 300 * 10 * SECOND_MS + 60 * MINUTE_MS,
});

const useStyles = themedStyles((theme) => ({
  board: { gap: GALLERY_SPACE.sectionGap },
  sample: { gap: GALLERY_SPACE.labelGap },
  box: {
    width: TRANSCRIPT_BOARD.width,
    borderWidth: GALLERY_SPACE.frameEdge,
    borderColor: theme.palette.rule,
    backgroundColor: theme.palette.paper,
    overflow: "hidden",
  },
}));

/** One sample: its label, and the conversation in a box `height` high. */
function Sample({
  label,
  height,
  transcript,
  width = TRANSCRIPT_BOARD.width,
}: {
  readonly label: string;
  readonly height: number;
  readonly transcript: TranscriptPart;
  /** The sample's width: the widest phone's, unless given. */
  readonly width?: number;
}): ReactNode {
  const styles = useStyles();
  return (
    <View style={styles.sample}>
      <AppText variant="caption">{label}</AppText>
      <View style={[styles.box, { height, width }]}>
        <OwnScroll>
          <Transcript transcript={transcript} actions={ACTIONS} footInset={0} />
        </OwnScroll>
      </View>
    </View>
  );
}

/** The board for the conversation: messages, silences and marker rows. */
export function TranscriptBoard() {
  const styles = useStyles();
  return (
    <View style={styles.board}>
      <Sample
        label="Every kind of message: another's run, the reader's with its knot, each state, a long name, a long text, a refused text cut at three lines, Try again under each failed line but the one too long"
        height={TRANSCRIPT_BOARD.everyKindHeight}
        transcript={EVERY_KIND}
      />
      <Sample
        label="The reader's failed lines with no connection: no Try again"
        height={TRANSCRIPT_BOARD.failedOfflineHeight}
        transcript={FAILED_OFFLINE}
      />
      <Sample
        label="Lines carried from the room left, refused for the room changing, for no room, and never answered: Send to this room; a line of this room: Try again"
        height={TRANSCRIPT_BOARD.carriedHeight}
        transcript={CARRIED}
      />
      <Sample
        label="The same lines on the smallest phone, so the longer key's word is seen whole at a large text"
        height={TRANSCRIPT_BOARD.carriedNarrowHeight}
        transcript={CARRIED}
        width={TRANSCRIPT_BOARD.narrowWidth}
      />
      <Sample
        label="Silences of 1 to 10 ticks, and the silence to the present"
        height={TRANSCRIPT_BOARD.everySilenceHeight}
        transcript={EVERY_SILENCE}
      />
      <Sample
        label="Not heard: a drop between two lines, and one still open at the foot"
        height={TRANSCRIPT_BOARD.shortHeight}
        transcript={NOT_HEARD}
      />
      <Sample
        label="Marker lines: a room joined yours; yours joined an older one; renamed"
        height={TRANSCRIPT_BOARD.tallHeight}
        transcript={MARKERS}
      />
      <Sample
        label="No message yet"
        height={TRANSCRIPT_BOARD.shortHeight}
        transcript={EMPTY}
      />
      <Sample
        label="One line"
        height={TRANSCRIPT_BOARD.shortHeight}
        transcript={ONE_LINE}
      />
      <Sample
        label="A dense room"
        height={TRANSCRIPT_BOARD.tallHeight}
        transcript={DENSE}
      />
      <Sample
        label="300 lines, the most the phone keeps"
        height={TRANSCRIPT_BOARD.tallHeight}
        transcript={LONGEST}
      />
    </View>
  );
}
