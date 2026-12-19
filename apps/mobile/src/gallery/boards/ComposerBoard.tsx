/**
 * The gallery's board for the composer, the standing strip and the stack over
 * the conversation's foot, each in the looks the model gives it, for reading
 * beside the mockup's scenes and its `draft.png`.
 *
 * Each composer is drawn from `composerLook`, as the page draws it, and holds
 * its own draft, so typing in one grows its field. Each strip is drawn from
 * `standingOf` where the model gives that strip, and stands where the page
 * puts it, from `PAGE.keysLeft`. One strip carries a key the model does not
 * give yet, and two carry the report's sentence under the connection's. The
 * stack is shown with made-up boxes in its places, with the height it tells.
 */

import { useMemo, useState, type ReactNode } from "react";
import { View } from "react-native";
import { AppText } from "../../components/AppText";
import { Composer } from "../../components/Composer";
import { Overlay } from "../../components/Overlay";
import { StandingStrip } from "../../components/StandingStrip";
import { composerLook } from "../../lib/composerLook";
import type { ReportStatus } from "../../lib/positionKeeper";
import type { RoomPageActions } from "../../lib/roomPage";
import type { ConnectionState } from "../../lib/socketClient";
import { standingOf, type Standing } from "../../lib/standing";
import { COMPOSER_BOARD } from "../../theme/parts/composer";
import { GALLERY_SPACE } from "../../theme/parts/gallery";
import { themedStyles } from "../../theme/themedStyles";
import { PAGE, STROKE, TURN } from "../../theme/tokens";
import { STILL_FEATURES } from "../galleryScenes";

/** A press that does nothing on the board. */
function nothing() {
  // The board has no server behind it.
}

/** The callbacks of every part on the board but the draft's, which each composer holds. */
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

const ONE_LINE = "did anyone see where the drum";
const THREE_LINES =
  "did anyone see where the drumline went after the projections, I think they moved over by the bike racks but";
const MANY_LINES =
  "moved over by the bike racks but I can not see past the crowd from here and my battery is nearly gone so if someone could just say which side of the fountain they are on that would be amazing, thanks";

/** The composers drawn: each a connection, a room or none, and a draft to start from. */
const COMPOSERS: readonly {
  readonly label: string;
  readonly connectionState: ConnectionState;
  readonly roomId: string | null;
  readonly draft: string;
}[] = [
  {
    label: "Empty, in a room",
    connectionState: "connected",
    roomId: "r1",
    draft: "",
  },
  {
    label: "A draft of one line",
    connectionState: "connected",
    roomId: "r1",
    draft: ONE_LINE,
  },
  {
    label: "Three lines: the field grows upward",
    connectionState: "connected",
    roomId: "r1",
    draft: THREE_LINES,
  },
  {
    label: "Many lines: held at five, the field scrolls inside",
    connectionState: "connected",
    roomId: "r1",
    draft: MANY_LINES,
  },
  {
    label: "Reconnecting: Send on, the line whole",
    connectionState: "reconnecting",
    roomId: "r1",
    draft: ONE_LINE,
  },
  {
    label: "Reconnecting, empty: Send quiet",
    connectionState: "reconnecting",
    roomId: "r1",
    draft: "",
  },
  {
    label: "Offline: Send off, the line dashed",
    connectionState: "offline",
    roomId: "r1",
    draft: ONE_LINE,
  },
  {
    label: "Offline, three lines",
    connectionState: "offline",
    roomId: "r1",
    draft: THREE_LINES,
  },
  {
    label: "No room: the dotted thread, the reason in the empty field",
    connectionState: "connected",
    roomId: null,
    draft: "",
  },
  {
    label: "Opened elsewhere: the reason in the empty field",
    connectionState: "replaced",
    roomId: "r1",
    draft: "",
  },
  {
    label: "Opened elsewhere, with a draft still to change or copy",
    connectionState: "replaced",
    roomId: "r1",
    draft: ONE_LINE,
  },
];

const REPORTED: ReportStatus = { kind: "reported" };

/** The strip `standingOf` gives; a board's strip is never `null`, so a value that gives none is a mistake on the board. */
function strip(
  connectionState: ConnectionState,
  reportStatus: ReportStatus,
): Standing {
  const standing = standingOf({ connectionState, reportStatus });
  if (standing === null) {
    throw new Error("The board asked for a strip the model does not give");
  }
  return standing;
}

/** The strips drawn. */
const STRIPS: readonly {
  readonly label: string;
  readonly strip: Standing;
}[] = [
  {
    label: "Quiet: reconnecting",
    strip: strip("reconnecting", REPORTED),
  },
  {
    label: "Quiet: the report, while connected",
    strip: strip("connected", { kind: "unavailable" }),
  },
  {
    label: "Warning: offline",
    strip: strip("offline", REPORTED),
  },
  {
    label: "Danger: opened elsewhere, without its key",
    strip: strip("replaced", REPORTED),
  },
  {
    label: "Danger: opened elsewhere, with its key",
    strip: {
      ...strip("replaced", REPORTED),
      action: "connectHere",
    },
  },
  {
    label: "Danger: the server closed the connection",
    strip: strip("stopped", REPORTED),
  },
  {
    label: "Quiet: a sentence of three lines and more",
    strip: strip("connected", { kind: "needsPrecise" }),
  },
  {
    label: "Warning: offline, with the refused permission's sentence under it",
    strip: strip("offline", { kind: "permissionRefused" }),
  },
  {
    label: "Quiet: reconnecting, with the rough position's sentence under it",
    strip: strip("reconnecting", { kind: "tooRough" }),
  },
];

const useStyles = themedStyles((theme) => ({
  board: { gap: GALLERY_SPACE.sectionGap },
  section: { gap: COMPOSER_BOARD.sampleGap },
  sample: { gap: GALLERY_SPACE.labelGap },
  frame: {
    alignSelf: "stretch",
    maxWidth:
      COMPOSER_BOARD.sampleWidth +
      GALLERY_SPACE.frameEdge +
      GALLERY_SPACE.frameEdge,
    borderWidth: GALLERY_SPACE.frameEdge,
    borderColor: theme.palette.rule,
    backgroundColor: theme.palette.paper,
  },
  stripPlace: { paddingLeft: PAGE.keysLeft },
  place: {
    height: COMPOSER_BOARD.placeHeight,
    justifyContent: "center",
    borderWidth: STROKE.hair,
    borderColor: theme.palette.faint,
    backgroundColor: theme.palette.raised,
  },
  pile: { width: PAGE.gutter },
  key: {
    width: COMPOSER_BOARD.keyWidth,
    borderBottomLeftRadius: TURN.block,
  },
  card: { height: COMPOSER_BOARD.cardHeight },
}));

/** A section of the board, with its heading. */
function Section({
  title,
  children,
}: {
  readonly title: string;
  readonly children: ReactNode;
}) {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <AppText role="sheetTitle">{title}</AppText>
      {children}
    </View>
  );
}

/** One sample with its label above it, in a frame of the mockup's screen width. */
function Sample({
  label,
  children,
}: {
  readonly label: string;
  readonly children: ReactNode;
}) {
  const styles = useStyles();
  return (
    <View style={styles.sample}>
      <AppText variant="caption">{label}</AppText>
      <View style={styles.frame}>{children}</View>
    </View>
  );
}

/** A composer that holds its own draft. */
function ComposerSample({
  connectionState,
  roomId,
  startDraft,
}: {
  readonly connectionState: ConnectionState;
  readonly roomId: string | null;
  readonly startDraft: string;
}) {
  const [draft, setDraft] = useState(startDraft);
  const look = useMemo(
    () => composerLook({ draft, roomId, connectionState, canRecord: false }),
    [draft, roomId, connectionState],
  );
  const actions = useMemo(() => ({ ...ACTIONS, changeDraft: setDraft }), []);
  return <Composer composer={look} actions={actions} draft={draft} />;
}

/** A made-up box in one of the stack's places, with its name. */
function Place({
  name,
  look,
}: {
  readonly name: string;
  readonly look: "pile" | "key" | "card";
}) {
  const styles = useStyles();
  return (
    <View style={[styles.place, styles[look]]}>
      <AppText variant="caption">{name}</AppText>
    </View>
  );
}

/** The stack with `places` filled, and the height it last told. */
function StackSample({
  places,
}: {
  readonly places: ReadonlySet<"pile" | "key" | "card">;
}) {
  const [height, setHeight] = useState<number | null>(null);
  return (
    <>
      <Overlay
        overlay={{ newBelow: null, card: null }}
        actions={ACTIONS}
        pile={places.has("pile") ? <Place name="Pile" look="pile" /> : null}
        newMessages={
          places.has("key") ? <Place name="New messages" look="key" /> : null
        }
        card={places.has("card") ? <Place name="Card" look="card" /> : null}
        onHeight={setHeight}
      />
      <AppText variant="caption">
        {height === null
          ? "Not laid out."
          : `Tells a height of ${String(height)}.`}
      </AppText>
    </>
  );
}

/** The stacks drawn: which places are filled. */
const STACKS: readonly {
  readonly label: string;
  readonly places: ReadonlySet<"pile" | "key" | "card">;
}[] = [
  { label: "Empty: no height", places: new Set() },
  { label: "The pile alone", places: new Set(["pile"]) },
  { label: "The key to the newest alone", places: new Set(["key"]) },
  { label: "The card alone", places: new Set(["card"]) },
  { label: "All three", places: new Set(["pile", "key", "card"]) },
];

/** The board for the composer, the standing strip and the stack over the conversation's foot. */
export function ComposerBoard() {
  const styles = useStyles();
  return (
    <View style={styles.board}>
      <Section title="Composer">
        {COMPOSERS.map((each) => (
          <Sample key={each.label} label={each.label}>
            <ComposerSample
              connectionState={each.connectionState}
              roomId={each.roomId}
              startDraft={each.draft}
            />
          </Sample>
        ))}
      </Section>
      <Section title="Standing strip">
        {STRIPS.map((each) => (
          <Sample key={each.label} label={each.label}>
            <View style={styles.stripPlace}>
              <StandingStrip strip={each.strip} actions={ACTIONS} />
            </View>
          </Sample>
        ))}
      </Section>
      <Section title="The stack over the conversation's foot">
        {STACKS.map((each) => (
          <Sample key={each.label} label={each.label}>
            <StackSample places={each.places} />
          </Sample>
        ))}
      </Section>
    </View>
  );
}
