/**
 * A member's figure, drawn: the squares and the bar `figureRects` places, the
 * coloured ones in the person colour the figure wears.
 *
 * It draws one of five looks of the same rectangles. Whole: ink squares, the
 * coloured ones filled with their colour, the bar in ink. Away: every square
 * and the bar as an outline, the ink ones in grey and the coloured ones in their
 * colour, so away reads by shape as well as by colour. Faint: every square and
 * the bar grey, outlined when also away. On ink, inside an open key: everything
 * in paper. A member with no number is an empty box of the figure's size.
 *
 * The root carries `figure-<number>` (`figure-none` for none) and every cell
 * `figure-square`, the bar included, as the mockup marks every cell of a figure
 * (`.e-mark`, `.e-cell`), so the two can be laid over each other.
 *
 * Delegates: what is drawn and where to `figureOf` and `figureRects`; colours to
 * the theme.
 */

import { memo, useMemo } from "react";
import { View, type ViewStyle } from "react-native";
import {
  figureOf,
  figureRects,
  type FigureColour,
  type FigureRects,
} from "../lib/figure";
import type { Rect } from "../lib/rect";
import { themedStyles } from "../theme/themedStyles";
import type { FigureWidth } from "../theme/tokens";

/** Props of `Figure`. */
export interface FigureProps {
  /** The number the figure is drawn from, or null for a member with none. */
  readonly number: number | null;
  /** The width it is drawn at. */
  readonly size: FigureWidth;
  /** Whether the member is away: the figure is drawn in outline. */
  readonly isAway?: boolean;
  /** Whether the figure is faint: every square grey, as for a former name. */
  readonly isFaint?: boolean;
  /** Whether it stands on ink, as in an open key: everything in paper. */
  readonly isOnInk?: boolean;
}

/** The colour a cell is drawn in, by the palette's name for it. */
type Tone = "ink" | "grey" | "paper" | "person0" | "person1" | "person2";

/** The tone of every colour a figure can wear. */
const PERSON_TONE: Readonly<Record<FigureColour, Tone>> = {
  0: "person0",
  1: "person1",
  2: "person2",
};

const useStyles = themedStyles((theme) => ({
  box: { flexShrink: 0 },
  cell: { position: "absolute" },
  fill_ink: { backgroundColor: theme.palette.ink },
  fill_grey: { backgroundColor: theme.palette.grey },
  fill_paper: { backgroundColor: theme.palette.paper },
  fill_person0: { backgroundColor: theme.palette.person0 },
  fill_person1: { backgroundColor: theme.palette.person1 },
  fill_person2: { backgroundColor: theme.palette.person2 },
  outline_ink: { borderColor: theme.palette.ink },
  outline_grey: { borderColor: theme.palette.grey },
  outline_paper: { borderColor: theme.palette.paper },
  outline_person0: { borderColor: theme.palette.person0 },
  outline_person1: { borderColor: theme.palette.person1 },
  outline_person2: { borderColor: theme.palette.person2 },
}));

type Styles = ReturnType<typeof useStyles>;

/** One cell as a view takes it: where it is and how it is drawn. */
interface CellView {
  readonly place: ViewStyle;
  readonly tone: ViewStyle;
}

/** The look a figure is drawn in, from its props. */
interface Look {
  readonly isAway: boolean;
  readonly isFaint: boolean;
  readonly isOnInk: boolean;
}

/**
 * The tone of a cell's fill, and of its outline when away: paper on ink, grey
 * when faint, the figure's colour on a coloured square, and otherwise ink
 * filled and grey outlined.
 */
function toneOf(
  look: Look,
  colour: FigureColour | null,
): { readonly fill: Tone; readonly outline: Tone } {
  if (look.isOnInk) return { fill: "paper", outline: "paper" };
  if (look.isFaint) return { fill: "grey", outline: "grey" };
  if (colour !== null) {
    const tone = PERSON_TONE[colour];
    return { fill: tone, outline: tone };
  }
  return { fill: "ink", outline: "grey" };
}

/** A cell at `rect`, drawn in `colour` (null for ink) with an outline `outline` wide when away. */
function cellView(
  styles: Styles,
  look: Look,
  rect: Rect,
  colour: FigureColour | null,
  outline: number,
): CellView {
  const tone = toneOf(look, colour);
  const place: ViewStyle = {
    left: rect.left,
    top: rect.top,
    width: rect.width,
    height: rect.height,
  };
  return look.isAway
    ? {
        place: { ...place, borderWidth: outline },
        tone: styles[`outline_${tone.outline}`],
      }
    : { place, tone: styles[`fill_${tone.fill}`] };
}

/** Every cell of `rects` as a view takes it, the bar last. */
function cellViews(
  styles: Styles,
  look: Look,
  rects: FigureRects,
  colour: FigureColour,
): readonly CellView[] {
  const cells = rects.squares.map((square) =>
    cellView(
      styles,
      look,
      square,
      square.isColoured ? colour : null,
      rects.squareOutline,
    ),
  );
  if (rects.bar === null || rects.barOutline === null) return cells;
  return [...cells, cellView(styles, look, rects.bar, null, rects.barOutline)];
}

/** Any figure, for the side of a box at a width when there is no number. */
const ANY_FIGURE = figureOf(0);

function FigureView({
  number,
  size,
  isAway = false,
  isFaint = false,
  isOnInk = false,
}: FigureProps) {
  const styles = useStyles();
  const drawn = useMemo(() => {
    if (number === null) {
      const side = figureRects(ANY_FIGURE, size).side;
      return { side, cells: [] };
    }
    const figure = figureOf(number);
    const rects = figureRects(figure, size);
    const look = { isAway, isFaint, isOnInk };
    return {
      side: rects.side,
      cells: cellViews(styles, look, rects, figure.colour),
    };
  }, [number, size, isAway, isFaint, isOnInk, styles]);
  return (
    <View
      style={[styles.box, { width: drawn.side, height: drawn.side }]}
      testID={number === null ? "figure-none" : `figure-${String(number)}`}
    >
      {drawn.cells.map((cell, i) => (
        <View
          // A cell's place in the figure is its identity: the cells of one figure never reorder.
          key={i}
          style={[styles.cell, cell.place, cell.tone]}
          testID="figure-square"
        />
      ))}
    </View>
  );
}

/** A member's figure at one of the widths of `FIGURE_SIZES`, drawn again only when its props change. */
export const Figure = memo(FigureView);
