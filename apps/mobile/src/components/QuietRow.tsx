/**
 * A quiet row at the conversation's foot that tells the newest change of who
 * is here: who arrived or who left, the reader moved here from another room,
 * or the reader joined this room.
 *
 * Who arrived or left (`.e-change`, the script's `changeRow`): a faint tick
 * across the room's line, out to the right for arrivals and short to the left
 * for departures; an empty figure column; the sentence in grey at the
 * messages' edge, and after it the figures of the first few, in outline for
 * those who left.
 *
 * The reader moved here (`.e-life-moved`, the script's `lifeRow`): the room
 * before's line, faint, to a cap beside the room's line, and the reader's
 * dashed hop from under it onto the room's line at a knot; once the card has
 * been closed, the reader's figure, the old name struck and the new one.
 *
 * The reader joined (`.e-life-joined`): the reader's ink thread meets the
 * room's line at a knot, beside the reader's figure and name.
 *
 * The still line runs under the row: the row draws only its own pieces. The
 * row carries `quiet-row` and its sentence `quiet-text`.
 */

import { memo, type ReactElement } from "react";
import { Text, View, type ViewStyle } from "react-native";
import { straightPieces, dashesOf } from "../lib/brokenLine";
import type { QuietRow as QuietLine } from "../lib/roomChange";
import {
  JOINED_ROW,
  LIFE_NAMES,
  MOVED_ROW,
  PEOPLE_TICK,
  QUIET_ROW,
} from "../theme/parts/change";
import { KNOT_PLACE } from "../theme/parts/drawn";
import { MARKER_ROW } from "../theme/parts/transcript";
import { typeStyle } from "../theme/theme";
import { themedStyles } from "../theme/themedStyles";
import { PAGE, STROKE, TYPE } from "../theme/tokens";
import { say } from "../wording";
import { Figure } from "./Figure";
import { Knot } from "./Knot";

/** Props of `QuietRow`. */
export interface QuietRowProps {
  readonly row: QuietLine;
}

/** The reader's dashed hop in a moved row, as pieces: down from under the cap, then across to the knot. */
const HOP_PIECES = {
  down: straightPieces(
    MOVED_ROW.hopDown.length,
    "upright",
    dashesOf(STROKE.line),
  ),
  across: straightPieces(
    MOVED_ROW.hopAcross.length,
    "across",
    dashesOf(STROKE.line),
  ),
} as const;

const useStyles = themedStyles((theme) => ({
  peopleRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: QUIET_ROW.minHeight,
    paddingRight: PAGE.textRight,
  },
  peopleGutter: { width: PAGE.gutter, height: QUIET_ROW.minHeight },
  tick: {
    position: "absolute",
    top: PEOPLE_TICK.top,
    height: PEOPLE_TICK.height,
    backgroundColor: theme.palette.faint,
  },
  tickArrived: {
    left: PEOPLE_TICK.arrived.left,
    width: PEOPLE_TICK.arrived.width,
  },
  tickLeft: { left: PEOPLE_TICK.left.left, width: PEOPLE_TICK.left.width },
  figureColumn: { width: PAGE.figureColumn },
  body: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: QUIET_ROW.bodyGapX,
    rowGap: QUIET_ROW.bodyGapY,
  },
  text: {
    ...typeStyle(TYPE.quietRow, theme),
    color: theme.palette.grey,
    flexShrink: 1,
  },
  figures: { flexDirection: "row", gap: QUIET_ROW.figuresGap },
  lifeRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: MARKER_ROW.padTop,
    paddingBottom: MARKER_ROW.padBottom,
    paddingRight: PAGE.textRight,
  },
  joinedGutter: {
    width: PAGE.gutter,
    alignSelf: "stretch",
    minHeight: MARKER_ROW.gutterMinHeight,
  },
  movedGutter: {
    width: PAGE.gutter,
    alignSelf: "stretch",
    minHeight: MOVED_ROW.gutterMinHeight,
  },
  thread: {
    position: "absolute",
    ...JOINED_ROW.thread,
    backgroundColor: theme.palette.ink,
  },
  joinedKnot: {
    position: "absolute",
    left: KNOT_PLACE.readerLeft,
    top: JOINED_ROW.knotTop,
  },
  movedKnot: {
    position: "absolute",
    left: KNOT_PLACE.readerLeft,
    top: MOVED_ROW.knotTop,
  },
  formerLine: {
    position: "absolute",
    ...MOVED_ROW.formerLine,
    backgroundColor: theme.palette.faint,
  },
  formerCap: {
    position: "absolute",
    ...MOVED_ROW.formerCap,
    backgroundColor: theme.palette.faint,
  },
  hopDown: {
    position: "absolute",
    left: MOVED_ROW.hopDown.left,
    top: MOVED_ROW.hopDown.top,
  },
  hopAcross: {
    position: "absolute",
    left: MOVED_ROW.hopAcross.left,
    top: MOVED_ROW.hopAcross.top,
  },
  hopPiece: { position: "absolute", backgroundColor: theme.palette.ink },
  names: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: LIFE_NAMES.gap,
    minHeight: LIFE_NAMES.minHeight,
  },
  struck: {
    ...typeStyle(TYPE.struck, theme),
    color: theme.palette.grey,
    textDecorationLine: "line-through",
    textDecorationColor: theme.palette.grey,
    flexShrink: 1,
  },
  name: {
    ...typeStyle(TYPE.lifeName, theme),
    color: theme.palette.ink,
    flexShrink: 1,
  },
}));

type Styles = ReturnType<typeof useStyles>;

/** Who arrived or left: the tick, the sentence and the first figures. */
function PeopleRow({
  row,
  styles,
}: {
  readonly row: Extract<QuietLine, { readonly kind: "arrived" | "left" }>;
  readonly styles: Styles;
}) {
  const isLeft = row.kind === "left";
  const sentence = say(isLeft ? "change.left" : "change.arrived", {
    names: row.names,
    count: row.count,
  });
  return (
    <View style={styles.peopleRow} testID="quiet-row">
      <View style={styles.peopleGutter}>
        <View
          style={[styles.tick, isLeft ? styles.tickLeft : styles.tickArrived]}
        />
      </View>
      <View style={styles.figureColumn} />
      <View style={styles.body}>
        <Text style={styles.text} testID="quiet-text">
          {sentence}
        </Text>
        <View style={styles.figures}>
          {row.figures.map((figure, i) => (
            // A figure's place in the row is its identity: two members can share a number.
            <Figure key={i} number={figure} size={14} isAway={isLeft} />
          ))}
        </View>
      </View>
    </View>
  );
}

/** The reader's dashed hop, as ink pieces. */
function Hop({
  pieces,
  style,
  styles,
}: {
  readonly pieces: (typeof HOP_PIECES)["down"];
  readonly style: ViewStyle;
  readonly styles: Styles;
}) {
  return (
    <View style={style}>
      {pieces.map((piece, i) => (
        // A piece's place along the hop is its identity.
        <View key={i} style={[styles.hopPiece, piece]} />
      ))}
    </View>
  );
}

/** The reader moved here: the room before's line to its cap, the hop to the knot, and the names once the card is closed. */
function MovedRow({
  row,
  styles,
}: {
  readonly row: Extract<QuietLine, { readonly kind: "moved" }>;
  readonly styles: Styles;
}) {
  const { names } = row;
  return (
    <View style={styles.lifeRow} testID="quiet-row">
      <View style={styles.movedGutter}>
        <View style={styles.formerLine} />
        <View style={styles.formerCap} />
        <Hop pieces={HOP_PIECES.down} style={styles.hopDown} styles={styles} />
        <Hop
          pieces={HOP_PIECES.across}
          style={styles.hopAcross}
          styles={styles}
        />
        <View style={styles.movedKnot}>
          <Knot kind="reader" />
        </View>
      </View>
      <View style={styles.figureColumn}>
        {names === null ? null : <Figure number={row.figure} size={17} />}
      </View>
      <View style={styles.body}>
        {names === null ? null : (
          <View
            style={styles.names}
            accessible
            accessibilityLabel={say("change.newName", { nickname: names.now })}
          >
            <Text style={styles.struck} testID="quiet-text">
              {names.was}
            </Text>
            <Text style={styles.name}>{names.now}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

/** The reader joined: the thread meets the line at the knot, beside the reader's figure and name. */
function JoinedRow({
  row,
  styles,
}: {
  readonly row: Extract<QuietLine, { readonly kind: "joined" }>;
  readonly styles: Styles;
}) {
  return (
    <View style={styles.lifeRow} testID="quiet-row">
      <View style={styles.joinedGutter}>
        <View style={styles.thread} />
        <View style={styles.joinedKnot}>
          <Knot kind="reader" />
        </View>
      </View>
      <View style={styles.figureColumn}>
        <Figure number={row.figure} size={17} />
      </View>
      <View style={styles.body}>
        <Text style={styles.name} testID="quiet-text">
          {row.name}
        </Text>
      </View>
    </View>
  );
}

function QuietRowView({ row }: QuietRowProps): ReactElement {
  const styles = useStyles();
  switch (row.kind) {
    case "arrived":
    case "left":
      return <PeopleRow row={row} styles={styles} />;
    case "moved":
      return <MovedRow row={row} styles={styles} />;
    case "joined":
      return <JoinedRow row={row} styles={styles} />;
  }
}

/** A quiet row, drawn again only when its row changes. */
export const QuietRow = memo(QuietRowView);
