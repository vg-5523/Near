/**
 * The room page of a room that ended for the reader, in place of the page
 * with nobody near (`no-room-again`, the script's `noRoomMain` with a room
 * before).
 *
 * The gutter holds the ended room's line from the page's top down to its cap,
 * and the reader's dotted thread from under the cap to the page's foot. Beside
 * it the column holds the reader's figure in that room, faint, and their name
 * there; the sentence that they are no longer in a room; and, as the page with
 * nobody near would, the report's sentence under it and the connection's
 * line. Blip's mark heads the column, where the page with nobody near has it.
 *
 * Gutter and column scroll together, as on the page with nobody near, so at a
 * large text or on a small phone the words are scrolled to and never cut.
 * Nothing on it is pressable. It carries `room-ended`; its parts carry
 * `room-stub`, `thread`, `stub-name`, `state-headline`, `state-sub`,
 * `connection-line` and `connection-sentence`.
 */

import { memo } from "react";
import { ScrollView, View } from "react-native";
import type { RoomPageActions, RoomPageModel } from "../lib/roomPage";
import { BEFORE_ROOM_COLUMN, CONNECTION_LINE } from "../theme/parts/beforeRoom";
import { ROOM_STUB } from "../theme/parts/change";
import { themedStyles } from "../theme/themedStyles";
import { BLIP_MARK, PAGE, ROOM_LINE_LEFT, STROKE } from "../theme/tokens";
import { say } from "../wording";
import { AppText } from "./AppText";
import { BlipMark } from "./BlipMark";
import { Figure } from "./Figure";
import { LineSegment } from "./LineSegment";
import { StateSquare } from "./StateSquare";

/** Props of `RoomEndedPage`. */
export interface RoomEndedPageProps {
  readonly roomEnded: NonNullable<RoomPageModel["roomEnded"]>;
  readonly actions: RoomPageActions;
}

const useStyles = themedStyles((theme) => ({
  page: { flex: 1 },
  content: { flexGrow: 1, flexDirection: "row" },
  gutter: { width: PAGE.gutter },
  stub: {
    position: "absolute",
    left: ROOM_LINE_LEFT,
    top: 0,
    width: STROKE.line,
    height: ROOM_STUB.lineBottom,
    backgroundColor: theme.palette.line,
  },
  cap: {
    position: "absolute",
    ...ROOM_STUB.cap,
    backgroundColor: theme.palette.line,
  },
  thread: {
    position: "absolute",
    left: ROOM_LINE_LEFT,
    top: ROOM_STUB.threadTop,
    bottom: 0,
    width: STROKE.line,
  },
  column: {
    flex: 1,
    paddingTop: BEFORE_ROOM_COLUMN.top,
    paddingLeft: BEFORE_ROOM_COLUMN.left,
    paddingRight: PAGE.sheetSide,
    paddingBottom: BEFORE_ROOM_COLUMN.bottom,
    gap: BEFORE_ROOM_COLUMN.gap,
  },
  // Where the page with nobody near has it: above the column's first words by the column's gap.
  brand: {
    position: "absolute",
    left: BEFORE_ROOM_COLUMN.left,
    top: BEFORE_ROOM_COLUMN.top - BEFORE_ROOM_COLUMN.gap - BLIP_MARK.side,
  },
  who: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: ROOM_STUB.whoGap,
  },
  // On Android a text in a row keeps its own width unless its box may shrink.
  words: { flexShrink: 1 },
  connection: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: CONNECTION_LINE.gap,
  },
}));

function RoomEndedPageView({ roomEnded }: RoomEndedPageProps) {
  const styles = useStyles();
  const { was, headline, sub, connection } = roomEnded;
  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.content}
      testID="room-ended"
    >
      <View style={styles.gutter}>
        <View style={styles.stub} testID="room-stub" />
        <View style={styles.cap} />
        <View style={styles.thread}>
          <LineSegment
            kind="dotted"
            direction="upright"
            length="fill"
            testID="thread"
          />
        </View>
      </View>
      <View style={styles.column}>
        <View style={styles.brand}>
          <BlipMark />
        </View>
        <View style={styles.who}>
          <Figure number={was.figure} size={17} isFaint />
          <View style={styles.words}>
            <AppText role="stubName" variant="caption" testID="stub-name">
              {was.name}
            </AppText>
          </View>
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
            <View style={styles.words}>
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
      </View>
    </ScrollView>
  );
}

/** The page of a room that ended, drawn again only when its part of the model changes. */
export const RoomEndedPage = memo(RoomEndedPageView);
