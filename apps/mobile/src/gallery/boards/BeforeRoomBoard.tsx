/**
 * The gallery's board for the pages with no room: every state of the page,
 * each made by the page's own model from a room state, a report and a
 * connection, and drawn in a box as wide as the mockup's phone at most.
 *
 * Its pages are the four the mockup draws, looking, no position, refused and
 * nobody near; the two pages of a reading set aside, too rough with no
 * position and needs precise with refused; looking's frame with each other
 * report and state of the connection that has its own sentence; and nobody
 * near with a report sentence under it and with the connection down. Its
 * last page is the longest headline on the smallest phone, in the box the
 * page has there beside the scenes' insets and the composer. A page whose
 * words are longer than its box scrolls inside it, as on a phone.
 */

import { View } from "react-native";
import { AppText } from "../../components/AppText";
import { BeforeRoomPage } from "../../components/BeforeRoomPage";
import { beforeRoomOf, type BeforeRoomPart } from "../../lib/beforeRoomPage";
import { roomSummary } from "../../lib/chatSummary";
import type { ReportStatus } from "../../lib/positionKeeper";
import type { RoomPageActions } from "../../lib/roomPage";
import {
  isConnectionStopped,
  type ConnectionState,
} from "../../lib/socketClient";
import { BEFORE_ROOM_BOARD } from "../../theme/parts/beforeRoom";
import { GALLERY_FRAMES, GALLERY_SPACE } from "../../theme/parts/gallery";
import { themedStyles } from "../../theme/themedStyles";
import { STROKE } from "../../theme/tokens";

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
    label: "Refused (permission-refused)",
    roomState: "none",
    report: { kind: "permissionRefused" },
    connection: "connected",
  },
  {
    label: "Refused, needs precise location",
    roomState: "none",
    report: { kind: "needsPrecise" },
    connection: "connected",
  },
  {
    label: "Refused, no connection",
    roomState: "none",
    report: { kind: "permissionRefused" },
    connection: "offline",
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
  },
];

/** The page `page` stands for, as the room page's model makes it. Returns `null` when the model would put the reader in a room, which no room state here can. */
function partOf(page: BoardPage): BeforeRoomPart | null {
  const summary = roomSummary<never>({
    roomState: page.roomState === "none" ? null : { room: null },
    status: page.report,
    isStopped: page.connection !== null && isConnectionStopped(page.connection),
  });
  return summary.kind === "room"
    ? null
    : beforeRoomOf({
        summary: summary.code,
        reportStatus: page.report,
        connectionState: page.connection,
        canOpenSettings: false,
      });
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
  goToNewest: nothing,
  closeCard: nothing,
  tryAgain: nothing,
  openSettings: nothing,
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
