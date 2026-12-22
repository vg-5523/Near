/**
 * The room page when the reader has no room: looking, no position, refused
 * or nobody near, each told by its words and by its own mark on the reader's
 * thread, with the connection's line under the words when it has something
 * to say (`.e-main-empty`, the script's `noRoomMain`).
 *
 * The gutter holds the empty head, the reader's dotted thread from under it
 * to the page's foot, and the state's mark: an open square for looking, the
 * thread broken for no position, a bar across it for refused, and the hollow
 * knot it runs on past for nobody near. Every mark is drawn in ink on paper,
 * so no state is told by colour. Beside the gutter, the column holds the
 * headline, the sentence under it, and the connection's line, its state
 * square and its words.
 *
 * The mark stands beside the headline's first line: it is drawn in a box as
 * high as that line as drawn (`drawnLineHeight`, which the phone's own text
 * scale enlarges as it does the line), at its place in a box of the line's
 * height at a text scale of 1, centred, so at a larger text it moves down by
 * half of what the line grew and stays beside the first line's words.
 * Gutter and column scroll together, so when the words are longer than the
 * page, at a large text or on a small screen, they are scrolled to and never
 * cut, and the mark stays beside them.
 *
 * Blip's mark heads the column, above the headline at the column's left and
 * one gap above it, at a place of its own that the words' layout never moves.
 *
 * The part's key, when it names one, is a primary press fitted to its word
 * (`.e-settings`), in the column under the sentences and over the
 * connection's line. The model names the settings key only on the refused
 * page and the needs-precise page, and only where the platform can open the
 * phone's settings, which a browser cannot.
 *
 * A browser instead offers Try again in a key slot at the column's left edge,
 * off while its location report is on its way. Both actions stay below the
 * words and clear of the debug corner. It carries `before-room`; its parts
 * carry `blip-mark`, `thread`, `seek`, `thread-break`, `thread-bar`, `knot`,
 * `state-headline`, `state-sub`, `before-room-key`, `connection-line` with
 * its `state-square`, and `connection-sentence`.
 */

import { memo, type ReactElement } from "react";
import { ScrollView, View } from "react-native";
import type {
  BeforeRoomKey,
  BeforeRoomPart,
  BeforeRoomState,
} from "../lib/beforeRoomPage";
import { drawnLineHeight } from "../lib/composerHeight";
import type { RoomPageActions } from "../lib/roomPage";
import {
  BEFORE_ROOM_COLUMN,
  CONNECTION_LINE,
  STATE_MARK,
  THREAD,
} from "../theme/parts/beforeRoom";
import { themedStyles } from "../theme/themedStyles";
import { BLIP_MARK, PAGE, ROOM_LINE_LEFT, STROKE, TYPE } from "../theme/tokens";
import { say } from "../wording";
import { AppButton } from "./AppButton";
import { AppText } from "./AppText";
import { BlipMark } from "./BlipMark";
import { EmptyHead } from "./EmptyHead";
import { Knot } from "./Knot";
import { LineSegment } from "./LineSegment";
import { StateSquare } from "./StateSquare";

/** Props of `BeforeRoomPage`. */
export interface BeforeRoomPageProps {
  readonly beforeRoom: BeforeRoomPart;
  readonly actions: RoomPageActions;
}

const useStyles = themedStyles((theme) => ({
  page: { flex: 1 },
  content: { flexGrow: 1, flexDirection: "row" },
  gutter: { width: PAGE.gutter },
  thread: {
    position: "absolute",
    left: ROOM_LINE_LEFT,
    top: THREAD.top,
    bottom: 0,
    width: STROKE.line,
  },
  // As high as the headline's first line as drawn, the phone's own scale included.
  markLine: {
    position: "absolute",
    left: 0,
    right: 0,
    top: BEFORE_ROOM_COLUMN.top,
    height: drawnLineHeight(TYPE.stateHeadline, theme),
    justifyContent: "center",
  },
  // As high as that line at a text scale of 1: the marks' places are in it.
  markBox: { height: TYPE.stateHeadline.line },
  seek: {
    position: "absolute",
    left: STATE_MARK.seek.left,
    top: STATE_MARK.seek.top,
    width: STATE_MARK.seek.side,
    height: STATE_MARK.seek.side,
    borderWidth: STROKE.line,
    borderColor: theme.palette.ink,
    backgroundColor: theme.palette.paper,
  },
  break: {
    position: "absolute",
    left: STATE_MARK.break.left,
    top: STATE_MARK.break.top,
    width: STATE_MARK.break.width,
    height: STATE_MARK.break.height,
    borderTopWidth: STROKE.line,
    borderBottomWidth: STROKE.line,
    borderColor: theme.palette.ink,
    backgroundColor: theme.palette.paper,
  },
  bar: {
    position: "absolute",
    left: STATE_MARK.bar.left,
    top: STATE_MARK.bar.top,
    width: STATE_MARK.bar.width,
    height: STATE_MARK.bar.height,
    backgroundColor: theme.palette.ink,
  },
  knot: {
    position: "absolute",
    left: STATE_MARK.knot.left,
    top: STATE_MARK.knot.top,
  },
  column: {
    flex: 1,
    paddingTop: BEFORE_ROOM_COLUMN.top,
    paddingLeft: BEFORE_ROOM_COLUMN.left,
    paddingRight: PAGE.sheetSide,
    paddingBottom: BEFORE_ROOM_COLUMN.bottom,
    gap: BEFORE_ROOM_COLUMN.gap,
  },
  // Above the headline by the column's gap, at the words' left edge.
  brand: {
    position: "absolute",
    left: BEFORE_ROOM_COLUMN.left,
    top: BEFORE_ROOM_COLUMN.top - BEFORE_ROOM_COLUMN.gap - BLIP_MARK.side,
  },
  // The press fits its word, at the column's left (`.e-settings`).
  key: { alignSelf: "flex-start" },
  connection: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: CONNECTION_LINE.gap,
  },
  // On Android a text in a row keeps its own width unless its box may shrink.
  connectionWords: { flexShrink: 1 },
  // The key slot: the key at the words' left edge, as wide as its word.
  keySlot: { alignSelf: "flex-start" },
}));

/** The key in the slot; a new key must have a press and a word. */
function KeyInSlot({
  name,
  actions,
}: {
  readonly name: BeforeRoomKey;
  readonly actions: RoomPageActions;
}): ReactElement {
  switch (name) {
    case "askLocationAgain":
    case "askingLocationAgain":
      return (
        <AppButton
          label={say("app.retry")}
          onPress={actions.askLocationAgain}
          isDisabled={name === "askingLocationAgain"}
          testID="before-room-key"
        />
      );
    case "openSettings":
      return (
        <AppButton
          label={say("settings.open")}
          onPress={actions.openSettings}
          testID="before-room-key"
        />
      );
  }
}

/** The mark `state` puts on the reader's thread; a state with no mark fails to compile here. */
function StateMark({
  state,
}: {
  readonly state: BeforeRoomState;
}): ReactElement {
  const styles = useStyles();
  switch (state) {
    case "looking":
      return <View style={styles.seek} testID="seek" />;
    case "noPosition":
      return <View style={styles.break} testID="thread-break" />;
    case "refused":
      return <View style={styles.bar} testID="thread-bar" />;
    case "nobodyNear":
      return (
        <View style={styles.knot}>
          <Knot kind="hollow" />
        </View>
      );
  }
}

function BeforeRoomPageView({ beforeRoom, actions }: BeforeRoomPageProps) {
  const styles = useStyles();
  const { state, headline, sub, connection, key } = beforeRoom;
  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.content}
      testID="before-room"
    >
      <View style={styles.gutter}>
        <EmptyHead />
        <View style={styles.thread}>
          <LineSegment
            kind="dotted"
            direction="upright"
            length="fill"
            testID="thread"
          />
        </View>
        <View style={styles.markLine}>
          <View style={styles.markBox}>
            <StateMark state={state} />
          </View>
        </View>
      </View>
      <View style={styles.column}>
        <View style={styles.brand}>
          <BlipMark />
        </View>
        <AppText role="stateHeadline" variant="title" testID="state-headline">
          {say(headline)}
        </AppText>
        {sub === null ? null : (
          <AppText role="stateSub" variant="caption" testID="state-sub">
            {say(sub)}
          </AppText>
        )}
        {connection === null ? null : (
          <View style={styles.connection} testID="connection-line">
            <StateSquare kind={connection.square} />
            <View style={styles.connectionWords}>
              <AppText
                role="status"
                variant="caption"
                testID="connection-sentence"
              >
                {say(connection.sentence)}
              </AppText>
            </View>
          </View>
        )}
        {key === null ? null : (
          <View style={styles.keySlot}>
            <KeyInSlot name={key} actions={actions} />
          </View>
        )}
      </View>
    </ScrollView>
  );
}

/** The page with no room, drawn again only when its part of the model changes. */
export const BeforeRoomPage = memo(BeforeRoomPageView);
