/**
 * The gallery's board for the pages with no room: every state of the page,
 * each made by the page's own model (`roomPageModel`) from a room state, a
 * report and a connection, with nothing written, seen or asked, and drawn in
 * a box as wide as the mockup's phone at most.
 *
 * Its pages are the four the mockup draws, looking, no position, refused and
 * nobody near; the two pages of a reading set aside, too rough with no
 * position and needs precise with refused; the refused pages as a phone
 * draws them, with the settings key, and as the web build does, without it;
 * looking's frame with each other
 * report and state of the connection that has its own sentence; and nobody
 * near with a report sentence under it and with the connection down. Its
 * last page is the longest headline on the smallest phone, in a box near the
 * height the page has there. A page whose
 * words are longer than its box scrolls inside it, as on a phone.
 */

import type { RoomState } from "@proximity/shared/protocol";
import { View } from "react-native";
import { AppText } from "../../components/AppText";
import { BeforeRoomPage } from "../../components/BeforeRoomPage";
import type { BeforeRoomPart } from "../../lib/beforeRoomPage";
import { UNREAD_CHOICE } from "../../lib/cussFilterChoice";
import { NOT_YET_LISTENING } from "../../lib/listening";
import { FIRST_HOLD } from "../../lib/listPlace";
import { NO_NICKNAMES_SEEN } from "../../lib/memberList";
import type { ReportStatus } from "../../lib/positionKeeper";
import { NO_CHANGE } from "../../lib/roomChange";
import {
  NO_SILENCE,
  NO_VOICE,
  roomPageModel,
  type RoomPageActions,
  type RoomPageInputs,
} from "../../lib/roomPage";
import type { ConnectionState } from "../../lib/socketClient";
import { BEFORE_ROOM_BOARD } from "../../theme/parts/beforeRoom";
import { GALLERY_FRAMES, GALLERY_SPACE } from "../../theme/parts/gallery";
import { themedStyles } from "../../theme/themedStyles";
import { STROKE } from "../../theme/tokens";
import { STILL_FEATURES } from "../galleryScenes";

/** Whether the reader has had a room state yet, and with no room. */
type RoomStateSeen = "none" | "noRoom";

/** One page on the board: its label, and what the model makes it from. */
interface BoardPage {
  readonly label: string;
  readonly roomState: RoomStateSeen;
  readonly report: ReportStatus;
  /** The connection's state; `null` for an app with no server. */
  readonly connection: ConnectionState | null;
  /** Whether it is drawn as on the smallest phone the gallery has, rather than the mockup's. */
  readonly isOnSmallestPhone?: boolean;
  /** In a browser, Try again: ready, or off while its report is on its way; absent on a phone. */
  readonly askAgain?: "ready" | "asking";
  /** Whether the page is made as on a phone, which can open its settings; otherwise as in the web build, which cannot. */
  readonly canOpenSettings?: boolean;
}

const PAGES: readonly BoardPage[] = [
  {
    label: "Looking, the connection opening (finding-position)",
    roomState: "none",
    report: { kind: "starting" },
    connection: "reconnecting",
  },
  {
    label: "Looking, connected, the first report on its way (finding-room)",
    roomState: "none",
    report: { kind: "starting" },
    connection: "connected",
  },
  {
    label: "Looking, reported, no room state yet",
    roomState: "none",
    report: { kind: "reported" },
    connection: "connected",
  },
  {
    label: "Looking, the report not answered",
    roomState: "none",
    report: { kind: "notDelivered" },
    connection: "connected",
  },
  {
    label: "Looking, no connection",
    roomState: "none",
    report: { kind: "starting" },
    connection: "offline",
  },
  {
    label: "Looking's frame, the server refused the report",
    roomState: "none",
    report: { kind: "refused", code: "INVALID_PAYLOAD" },
    connection: "connected",
  },
  {
    label: "Looking's frame, no server",
    roomState: "none",
    report: { kind: "notConfigured" },
    connection: null,
  },
  {
    label: "Looking's frame, open somewhere else",
    roomState: "none",
    report: { kind: "stopped" },
    connection: "replaced",
  },
  {
    label: "Looking's frame, the server closed the connection",
    roomState: "none",
    report: { kind: "stopped" },
    connection: "stopped",
  },
  {
    label: "No position (no-position)",
    roomState: "none",
    report: { kind: "unavailable" },
    connection: "connected",
  },
  {
    label: "No position, too rough",
    roomState: "none",
    report: { kind: "tooRough" },
    connection: "connected",
  },
  {
    label: "No position, too rough after a room state",
    roomState: "noRoom",
    report: { kind: "tooRough" },
    connection: "connected",
  },
  {
    label: "No position, connecting",
    roomState: "none",
    report: { kind: "unavailable" },
    connection: "reconnecting",
  },
  {
    label: "Refused, on a phone, with its settings key (permission-refused)",
    roomState: "none",
    report: { kind: "permissionRefused" },
    connection: "connected",
    canOpenSettings: true,
  },
  {
    label: "Refused, in the web build, which has no settings key",
    roomState: "none",
    report: { kind: "permissionRefused" },
    connection: "connected",
  },
  {
    label: "Refused, needs precise location, on a phone",
    roomState: "none",
    report: { kind: "needsPrecise" },
    connection: "connected",
    canOpenSettings: true,
  },
  {
    label: "Refused, needs precise location, in the web build",
    roomState: "none",
    report: { kind: "needsPrecise" },
    connection: "connected",
  },
  {
    label: "Refused, no connection, on a phone",
    roomState: "none",
    report: { kind: "permissionRefused" },
    connection: "offline",
    canOpenSettings: true,
  },
  {
    label: "Refused, in a browser: Try again",
    roomState: "none",
    report: { kind: "permissionRefused" },
    connection: "connected",
    askAgain: "ready",
  },
  {
    label: "Refused, in a browser: Try again off while it asks",
    roomState: "none",
    report: { kind: "permissionRefused" },
    connection: "connected",
    askAgain: "asking",
  },
  {
    label:
      "Refused, in a browser, needs precise location, on the smallest phone",
    roomState: "none",
    report: { kind: "needsPrecise" },
    connection: "offline",
    isOnSmallestPhone: true,
    askAgain: "ready",
  },
  {
    label: "Nobody near (no-room)",
    roomState: "noRoom",
    report: { kind: "reported" },
    connection: "connected",
  },
  {
    label: "Nobody near, the report not answered",
    roomState: "noRoom",
    report: { kind: "notDelivered" },
    connection: "connected",
  },
  {
    label: "Nobody near, connecting",
    roomState: "noRoom",
    report: { kind: "reported" },
    connection: "reconnecting",
  },
  {
    label: "Refused, needs precise location, on the smallest phone",
    roomState: "none",
    report: { kind: "needsPrecise" },
    connection: "offline",
    isOnSmallestPhone: true,
    canOpenSettings: true,
  },
];

/** A room state that tells the reader they are in no room. */
const NO_ROOM: RoomState = {
  reason: "reply",
  you: "m1",
  room: null,
  reachM: null,
  renames: null,
  nearby: "few",
  silenced: [],
  arrived: [],
  left: [],
  joined: [],
  mergedFrom: [],
};

/** The board's present, made up: nothing on a page with no room reads it. */
const BOARD_NOW_MS = 1_794_674_400_000;

/** What the model is made from on every page but its room state, report, connection and settings: nothing written, seen or asked. */
const NOTHING_ELSE: Omit<
  RoomPageInputs,
  "connectionState" | "roomState" | "reportStatus" | "canOpenSettings"
> = {
  entries: [],
  seen: NO_NICKNAMES_SEEN,
  hide: (text) => text,
  listening: NOT_YET_LISTENING,
  another: { canAsk: false, isAsking: false, result: null },
  filter: UNREAD_CHOICE,
  polls: null,
  draft: "",
  nowMs: BOARD_NOW_MS,
  open: null,
  list: FIRST_HOLD,
  canAskLocationAgain: false,
  isAskingLocationAgain: false,
  voice: NO_VOICE,
  silence: NO_SILENCE,
  shouts: null,
  cues: null,
  roomName: null,
  isBeforeQuestion: false,
  change: NO_CHANGE,
};

/** The page `page` stands for, as the room page's model makes it. Returns `null` when the model puts the reader in a room, which no room state here can. */
function partOf(page: BoardPage): BeforeRoomPart | null {
  return roomPageModel({
    ...NOTHING_ELSE,
    connectionState: page.connection,
    roomState: page.roomState === "none" ? null : NO_ROOM,
    reportStatus: page.report,
    canAskLocationAgain: page.askAgain !== undefined,
    isAskingLocationAgain: page.askAgain === "asking",
    canOpenSettings: page.canOpenSettings === true,
  }).beforeRoom;
}

const PARTS = PAGES.flatMap((page) => {
  const part = partOf(page);
  return part === null
    ? []
    : [
        {
          label: page.label,
          part,
          isOnSmallestPhone: page.isOnSmallestPhone === true,
        },
      ];
});

/** A press that does nothing on the board. */
function nothing() {
  // The board has no server, storage or settings behind its pages.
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
  sample: { gap: BEFORE_ROOM_BOARD.labelGap },
  page: {
    borderWidth: STROKE.hair,
    borderColor: theme.palette.rule,
    backgroundColor: theme.palette.paper,
  },
  onMockupPhone: {
    height: BEFORE_ROOM_BOARD.pageHeight,
    maxWidth: GALLERY_FRAMES["412x915"].width,
  },
  onSmallestPhone: {
    height: BEFORE_ROOM_BOARD.smallPageHeight,
    maxWidth: GALLERY_FRAMES["320x640"].width,
  },
}));

/** The board for the pages with no room. */
export function BeforeRoomBoard() {
  const styles = useStyles();
  return (
    <View style={styles.board}>
      {PARTS.map(({ label, part, isOnSmallestPhone }) => (
        <View key={label} style={styles.sample}>
          <AppText variant="caption">{label}</AppText>
          <View
            style={[
              styles.page,
              isOnSmallestPhone ? styles.onSmallestPhone : styles.onMockupPhone,
            ]}
          >
            <BeforeRoomPage beforeRoom={part} actions={ACTIONS} />
          </View>
        </View>
      ))}
    </View>
  );
}
