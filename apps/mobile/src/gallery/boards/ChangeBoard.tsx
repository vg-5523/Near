/**
 * The gallery's board for a change of room: the card, the quiet rows at the
 * conversation's foot, and the page of a room that ended.
 *
 * Every sample is made from made-up room states through the change's own
 * rules (`noteRoomState`, `changeCardOf`, `quietRowsOf`, `roomEndedOf`), as
 * the page makes them, so what the board draws is what the page can draw. A
 * foot sample stands as the page's foot does: the room's still line under
 * the quiet rows, and the card under them, in from each side as the stack
 * over the foot places it. Its kinds: joined with one other and with many;
 * moved with the card up and closed, and with long names; another name; who
 * arrived and left, one, two, and more than six; left alone, which cannot be
 * closed; and the smallest phone. Then the page of a room that ended,
 * connected, with the connection dropping and a report sentence, and on the
 * smallest phone with a long name. Close does nothing on the board.
 */

import {
  roomStateOf,
  type Room,
  type RoomMember,
  type RoomState,
  type RoomStateReason,
} from "@proximity/shared/protocol";
import { View } from "react-native";
import { AppText } from "../../components/AppText";
import { ChangeCard } from "../../components/ChangeCard";
import { LineSegment } from "../../components/LineSegment";
import { QuietRow } from "../../components/QuietRow";
import { RoomEndedPage } from "../../components/RoomEndedPage";
import { beforeRoomOf } from "../../lib/beforeRoomPage";
import { NO_NICKNAMES_SEEN, rememberNicknames } from "../../lib/memberList";
import type { ReportStatus } from "../../lib/positionKeeper";
import {
  changeCardOf,
  closeCard,
  NO_CHANGE,
  noteRoomState,
  quietRowsOf,
  roomEndedOf,
  type ChangeCardPart,
  type QuietRow as QuietLine,
  type RoomChange,
  type RoomEndedPart,
} from "../../lib/roomChange";
import type { RoomPageActions } from "../../lib/roomPage";
import type { ConnectionState } from "../../lib/socketClient";
import { CHANGE_BOARD } from "../../theme/parts/change";
import { GALLERY_FRAMES, GALLERY_SPACE } from "../../theme/parts/gallery";
import { themedStyles } from "../../theme/themedStyles";
import { PAGE, ROOM_LINE_LEFT, STROKE } from "../../theme/tokens";
import { STILL_FEATURES } from "../galleryScenes";

const ROOM_BEFORE = "1794387600000-3";
const ROOM_NOW = "1794387600000-9";
const YOU = "m7";
const BOARD_NOW_MS = 1_794_674_400_000;
const LONG_NAME = "Extraordinarily Thoughtful Salamander";

function member(memberKey: string, nickname: string): RoomMember {
  return { memberKey, nickname, isLive: true };
}

const READER = member(YOU, "Curious Otter");
const HERON = member("m2", "Calm Heron");
const WREN = member("m3", "Lucky Wren");
const LYNX = member("m11", "Quiet Lynx");
const CROWD = Array.from({ length: 10 }, (_, i) =>
  member(`m${String(20 + i)}`, `Made Up ${String(i + 1)}`),
);

function room(id: string, members: readonly RoomMember[]): Room {
  return {
    id,
    callSign: "Kilo 7",
    beganAtMs: BOARD_NOW_MS - 600_000,
    members,
  };
}

function stateOf(reason: RoomStateReason, inRoom: Room | null): RoomState {
  return roomStateOf({ reason, you: YOU, room: inRoom, reachM: null });
}

/** The board's conversations hold no line, so none comes after a change. */
const NO_LINES: ReadonlySet<string> = new Set();

/** The record after noting `states` in order. */
function noted(states: readonly RoomState[]): RoomChange {
  return states.reduce(
    (change, state) => noteRoomState(change, state, NO_LINES),
    NO_CHANGE,
  );
}

/** A sample of the conversation's foot: its label, its rows and its card, and whether it stands on the smallest phone. */
interface FootSample {
  readonly label: string;
  readonly rows: readonly QuietLine[];
  readonly card: ChangeCardPart | null;
  readonly isSmall: boolean;
}

/** The foot after `states`, with the card closed when `isClosed`, in the room of the last state, the names seen in every room state's room. */
function footOf(
  label: string,
  states: readonly RoomState[],
  options: { readonly isClosed?: boolean; readonly isSmall?: boolean } = {},
): FootSample {
  const change =
    options.isClosed === true ? closeCard(noted(states)) : noted(states);
  const now = states.at(-1)?.room ?? room(ROOM_NOW, [READER]);
  const seen = states.reduce(
    (was, state) => rememberNicknames(was, state.room, []),
    NO_NICKNAMES_SEEN,
  );
  const input = { change, room: now, you: YOU, cues: null };
  return {
    label,
    rows: quietRowsOf({ ...input, entries: [], seen }) ?? [],
    card: changeCardOf(input),
    isSmall: options.isSmall === true,
  };
}

const MOVED = [
  stateOf("reply", room(ROOM_BEFORE, [HERON, READER])),
  stateOf(
    "entered",
    room(ROOM_NOW, [WREN, { ...READER, nickname: "Jovial Marten" }]),
  ),
];

const MOVED_LONG = [
  stateOf(
    "reply",
    room(ROOM_BEFORE, [HERON, { ...READER, nickname: LONG_NAME }]),
  ),
  stateOf(
    "entered",
    room(ROOM_NOW, [
      WREN,
      { ...READER, nickname: "Bold Marigold Wandering The Long Noon" },
    ]),
  ),
];

const FEET: readonly FootSample[] = [
  footOf("Joined, one other (quiet-two)", [
    stateOf("entered", room(ROOM_NOW, [HERON, READER])),
  ]),
  footOf("Joined, ten others", [
    stateOf("entered", room(ROOM_NOW, [...CROWD.slice(0, 11), READER])),
  ]),
  footOf("Moved, the card up (moved)", MOVED),
  footOf("Moved, the card closed: the row carries the names", MOVED, {
    isClosed: true,
  }),
  footOf("Moved, long names", MOVED_LONG),
  footOf("Moved, long names, the card closed", MOVED_LONG, { isClosed: true }),
  footOf("Another name (name-changed)", [
    stateOf("reply", room(ROOM_NOW, [HERON, READER])),
    stateOf(
      "members",
      room(ROOM_NOW, [HERON, { ...READER, nickname: "Jovial Marten" }]),
    ),
  ]),
  footOf("One arrived", [
    stateOf("reply", room(ROOM_NOW, [HERON, READER])),
    stateOf("members", room(ROOM_NOW, [HERON, WREN, READER])),
  ]),
  footOf("Two arrived, one left (people-changed)", [
    stateOf("reply", room(ROOM_NOW, [HERON, READER, LYNX])),
    stateOf(
      "members",
      room(ROOM_NOW, [HERON, WREN, ...CROWD.slice(0, 1), READER]),
    ),
  ]),
  footOf("Eight arrived, three left: six figures each at most", [
    stateOf("reply", room(ROOM_NOW, [HERON, WREN, READER, LYNX])),
    stateOf("members", room(ROOM_NOW, [...CROWD.slice(0, 8), READER])),
  ]),
  footOf("Left alone (left-alone): the card cannot be closed", [
    stateOf("reply", room(ROOM_NOW, [HERON, READER])),
    stateOf("members", room(ROOM_NOW, [READER])),
  ]),
  footOf("Moved, long names, on the smallest phone", MOVED_LONG, {
    isSmall: true,
  }),
  footOf(
    "Two arrived, one with a long name, on the smallest phone",
    [
      stateOf("reply", room(ROOM_NOW, [HERON, READER])),
      stateOf(
        "members",
        room(ROOM_NOW, [HERON, WREN, member("m30", LONG_NAME), READER]),
      ),
    ],
    { isSmall: true },
  ),
];

/** A sample of the page of a room that ended. */
interface EndedSample {
  readonly label: string;
  readonly part: RoomEndedPart;
  readonly isSmall: boolean;
}

function endedOf(
  label: string,
  readerName: string,
  report: ReportStatus,
  connection: ConnectionState,
  isSmall = false,
): EndedSample | null {
  const change = noted([
    stateOf(
      "entered",
      room(ROOM_BEFORE, [HERON, { ...READER, nickname: readerName }]),
    ),
    stateOf("left", null),
  ]);
  const part = roomEndedOf(
    change,
    beforeRoomOf({
      summary: "chat.noRoom",
      reportStatus: report,
      connectionState: connection,
      canOpenSettings: false,
      canAskLocationAgain: false,
      isAskingLocationAgain: false,
    }),
  );
  return part === null ? null : { label, part, isSmall };
}

const ENDED: readonly EndedSample[] = [
  endedOf(
    "A room ended (no-room-again)",
    "Curious Otter",
    { kind: "reported" },
    "connected",
  ),
  endedOf(
    "A room ended, no position, the connection dropping",
    "Curious Otter",
    { kind: "unavailable" },
    "reconnecting",
  ),
  endedOf(
    "A room ended, a long name, on the smallest phone",
    LONG_NAME,
    { kind: "permissionRefused" },
    "offline",
    true,
  ),
].filter((sample) => sample !== null);

/** A press that does nothing on the board. */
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

const useStyles = themedStyles((theme) => ({
  board: { gap: GALLERY_SPACE.sectionGap },
  sample: { gap: CHANGE_BOARD.labelGap },
  frame: {
    borderWidth: STROKE.hair,
    borderColor: theme.palette.rule,
    backgroundColor: theme.palette.paper,
    maxWidth: GALLERY_FRAMES["412x915"].width,
  },
  small: { maxWidth: GALLERY_FRAMES["320x640"].width },
  foot: { minHeight: CHANGE_BOARD.footHeight, justifyContent: "flex-end" },
  stillLine: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: ROOM_LINE_LEFT,
    width: STROKE.line,
  },
  card: { margin: PAGE.inset },
  page: { height: CHANGE_BOARD.pageHeight },
}));

/** The board for a change of room. */
export function ChangeBoard() {
  const styles = useStyles();
  return (
    <View style={styles.board}>
      {FEET.map(({ label, rows, card, isSmall }) => (
        <View key={label} style={styles.sample}>
          <AppText variant="caption">{label}</AppText>
          <View
            style={[styles.frame, styles.foot, isSmall ? styles.small : null]}
          >
            <View style={styles.stillLine} pointerEvents="none">
              <LineSegment kind="room" direction="upright" length="fill" />
            </View>
            {rows.map((row) => (
              <QuietRow key={row.kind} row={row} />
            ))}
            {card === null ? null : (
              <View style={styles.card}>
                <ChangeCard card={card} actions={ACTIONS} />
              </View>
            )}
          </View>
        </View>
      ))}
      {ENDED.map(({ label, part, isSmall }) => (
        <View key={label} style={styles.sample}>
          <AppText variant="caption">{label}</AppText>
          <View
            style={[styles.frame, styles.page, isSmall ? styles.small : null]}
          >
            <RoomEndedPage roomEnded={part} actions={ACTIONS} />
          </View>
        </View>
      ))}
    </View>
  );
}
