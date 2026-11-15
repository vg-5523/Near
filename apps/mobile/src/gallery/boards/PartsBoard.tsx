/**
 * The gallery's board for the drawn parts: figures, the age gauge, the line's
 * pieces, the knots, the state squares and the key's surface, each in its
 * every look, for reading beside the mockup's `marks.png` and `ages.png`.
 *
 * Its last section is every figure from 0 to 929 at the conversation's width,
 * ten to a row, mounted by a press, and says how long they took to mount: the
 * script time from the table's first render to the end of its commit, by the
 * clock `performance.now()` gives. Mounted by a press, nothing else is
 * rendered inside that time; the table can be taken down and mounted again
 * to read the number afresh.
 *
 * The table waits for the press because on an Android emulator its several
 * thousand native views make a drawing pass of the board's scroll view take
 * longer than the five seconds the system waits for input, and the board
 * cannot be scrolled while it stands.
 */

import { memo, useLayoutEffect, useState, type ReactNode } from "react";
import { View } from "react-native";
import { AgeGauge } from "../../components/AgeGauge";
import { AppButton } from "../../components/AppButton";
import { AppText } from "../../components/AppText";
import { Figure, type FigureProps } from "../../components/Figure";
import { KeySurface } from "../../components/KeySurface";
import { Knot } from "../../components/Knot";
import {
  LineSegment,
  LineTurn,
  type LineKind,
} from "../../components/LineSegment";
import {
  StateSquare,
  type StateSquareKind,
} from "../../components/StateSquare";
import { gaugeOf, gaugeRects } from "../../lib/ageGauge";
import { FIGURE_FORMS } from "../../lib/figure";
import { KNOT_PLACE, PARTS_BOARD } from "../../theme/parts/drawn";
import { GALLERY_SPACE } from "../../theme/parts/gallery";
import { themedStyles } from "../../theme/themedStyles";
import { PAGE, type FigureWidth } from "../../theme/tokens";

/** Every width a figure is drawn at. */
const WIDTHS: readonly FigureWidth[] = [14, 17, 20, 23, 64];

/** The width of a figure beside a message. */
const CONVERSATION_WIDTH: FigureWidth = 23;

/** A handful of numbers: the drawing rules' hand-worked figures, two on a bar, and none. */
const HANDFUL: readonly (number | null)[] = [0, 1, 6, 155, 310, 660, 793, null];

/** The looks a figure is drawn in on paper. */
const LOOKS: readonly {
  readonly label: string;
  readonly look: Pick<FigureProps, "isAway" | "isFaint">;
}[] = [
  { label: "Whole", look: {} },
  { label: "Away", look: { isAway: true } },
  { label: "Faint", look: { isFaint: true } },
  { label: "Faint and away", look: { isAway: true, isFaint: true } },
];

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;
const WEEK_MS = 7 * DAY_MS;

/** The nine ages of the mockup's `ages.png`, with the gauge each draws. */
const AGES = [
  { label: "1 minute", ageMs: MINUTE_MS },
  { label: "10 minutes", ageMs: 10 * MINUTE_MS },
  { label: "1 hour", ageMs: HOUR_MS },
  { label: "6 hours", ageMs: 6 * HOUR_MS },
  { label: "1 day", ageMs: DAY_MS },
  { label: "3 days", ageMs: 3 * DAY_MS },
  { label: "1 week", ageMs: WEEK_MS },
  { label: "2 weeks", ageMs: 2 * WEEK_MS },
  { label: "4 weeks", ageMs: 4 * WEEK_MS },
].map((age) => ({ ...age, rects: gaugeRects(gaugeOf(age.ageMs)) }));

/** The left edge of the room's line in a gutter, as the drawing rules place it. */
const LINE_LEFT = gaugeRects(gaugeOf(0)).line.left;

const LINE_KINDS: readonly LineKind[] = [
  "room",
  "dashed",
  "dotted",
  "former",
  "formerDashed",
];

const STATE_KINDS: readonly StateSquareKind[] = [
  "pending",
  "sent",
  "notDelivered",
  "refused",
];

/** The figures' table: each row's first number and its numbers. */
const FIGURE_ROWS = Array.from(
  { length: Math.ceil(FIGURE_FORMS / PARTS_BOARD.figuresPerRow) },
  (_, row) => {
    const first = row * PARTS_BOARD.figuresPerRow;
    const last = Math.min(FIGURE_FORMS, first + PARTS_BOARD.figuresPerRow);
    return {
      first,
      numbers: Array.from({ length: last - first }, (__, i) => first + i),
    };
  },
);

const useStyles = themedStyles((theme) => ({
  board: { gap: GALLERY_SPACE.sectionGap },
  section: { gap: PARTS_BOARD.rowGap },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: PARTS_BOARD.sampleGap,
  },
  sample: { gap: GALLERY_SPACE.labelGap },
  ink: {
    alignSelf: "flex-start",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: PARTS_BOARD.sampleGap,
    padding: PARTS_BOARD.inkPad,
    backgroundColor: theme.palette.ink,
  },
  gaugeBox: { width: PAGE.gutter, height: PARTS_BOARD.gaugeSampleHeight },
  uprightBox: { height: PARTS_BOARD.lineUpright },
  fillUprightBox: { height: PARTS_BOARD.fillBox, width: PAGE.gutter },
  fillAcrossBox: { width: PARTS_BOARD.fillBox, height: PAGE.gutter },
  turnFillBox: { width: PARTS_BOARD.turnWidth, height: PARTS_BOARD.fillBox },
  gutter: { width: PAGE.gutter, height: PARTS_BOARD.gutterSampleHeight },
  lineInGutter: {
    position: "absolute",
    left: LINE_LEFT,
    top: 0,
    bottom: 0,
  },
  readerKnot: {
    position: "absolute",
    left: KNOT_PLACE.readerLeft,
    top: PARTS_BOARD.knotTop,
  },
  hollowKnot: {
    position: "absolute",
    left: KNOT_PLACE.hollowLeft,
    top: PARTS_BOARD.knotTop,
  },
  keyWords: { flexShrink: 1 },
  keyWide: { width: PARTS_BOARD.keyWide },
  keyNarrow: { width: PARTS_BOARD.keyNarrow },
  figureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: PARTS_BOARD.rowGap,
  },
  rowNumber: { width: PARTS_BOARD.rowNumberWidth },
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

/** One sample with its label above it. */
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
      {children}
    </View>
  );
}

/** A handful of figures at every width, in each look on paper and on ink. */
function FiguresInEveryLook() {
  const styles = useStyles();
  return (
    <Section title="Figures: a handful at every width">
      {LOOKS.map(({ label, look }) => (
        <Sample key={label} label={label}>
          {WIDTHS.map((width) => (
            <View key={width} style={styles.row}>
              {HANDFUL.map((number) => (
                <Figure
                  key={String(number)}
                  number={number}
                  size={width}
                  {...look}
                />
              ))}
            </View>
          ))}
        </Sample>
      ))}
      <Sample label="On ink, as in an open key">
        {WIDTHS.map((width) => (
          <View key={width} style={styles.ink}>
            {HANDFUL.map((number) => (
              <Figure
                key={String(number)}
                number={number}
                size={width}
                isOnInk
              />
            ))}
          </View>
        ))}
      </Sample>
    </Section>
  );
}

/** The age gauge at the nine ages of `ages.png`. */
function Gauges() {
  const styles = useStyles();
  return (
    <Section title="The age gauge">
      <View style={styles.row}>
        {AGES.map((age) => (
          <Sample key={age.label} label={age.label}>
            <View style={styles.gaugeBox}>
              <AgeGauge rects={age.rects} />
            </View>
          </Sample>
        ))}
      </View>
    </Section>
  );
}

/** Every kind of line, upright and across, filling a box, and turned. */
function Lines() {
  const styles = useStyles();
  return (
    <Section title="The line's pieces">
      {LINE_KINDS.map((kind) => (
        <Sample key={kind} label={kind}>
          <View style={styles.row}>
            <View style={styles.uprightBox}>
              <LineSegment
                kind={kind}
                direction="upright"
                length={PARTS_BOARD.lineUpright}
              />
            </View>
            <LineSegment
              kind={kind}
              direction="across"
              length={PARTS_BOARD.lineAcross}
            />
            <View style={styles.fillUprightBox}>
              <LineSegment kind={kind} direction="upright" length="fill" />
            </View>
            <View style={styles.fillAcrossBox}>
              <LineSegment kind={kind} direction="across" length="fill" />
            </View>
            <LineTurn
              kind={kind}
              width={PARTS_BOARD.turnWidth}
              height={PARTS_BOARD.turnHeight}
            />
            <View style={styles.turnFillBox}>
              <LineTurn kind={kind} width="fill" height="fill" />
            </View>
          </View>
        </Sample>
      ))}
    </Section>
  );
}

/** The knots, alone and on their lines. */
function Knots() {
  const styles = useStyles();
  return (
    <Section title="Knots">
      <View style={styles.row}>
        <Sample label="The reader's">
          <Knot kind="reader" />
        </Sample>
        <Sample label="Hollow">
          <Knot kind="hollow" />
        </Sample>
        <Sample label="On the room's line">
          <View style={styles.gutter}>
            <View style={styles.lineInGutter}>
              <LineSegment kind="room" direction="upright" length="fill" />
            </View>
            <View style={styles.readerKnot}>
              <Knot kind="reader" />
            </View>
          </View>
        </Sample>
        <Sample label="On the thread">
          <View style={styles.gutter}>
            <View style={styles.lineInGutter}>
              <LineSegment kind="dotted" direction="upright" length="fill" />
            </View>
            <View style={styles.hollowKnot}>
              <Knot kind="hollow" />
            </View>
          </View>
        </Sample>
      </View>
    </Section>
  );
}

/** The four state squares, on paper and on ink. */
function StateSquares() {
  const styles = useStyles();
  return (
    <Section title="State squares">
      <View style={styles.row}>
        {STATE_KINDS.map((kind) => (
          <Sample key={kind} label={kind}>
            <StateSquare kind={kind} />
          </Sample>
        ))}
      </View>
      <View style={styles.ink}>
        {STATE_KINDS.map((kind) => (
          <StateSquare key={kind} kind={kind} isOnInk />
        ))}
      </View>
    </Section>
  );
}

/** What a sample key holds: the reader's figure and the name key's sentence. */
function KeyContent({ isOpen }: { readonly isOpen: boolean }) {
  const styles = useStyles();
  return (
    <>
      <Figure number={660} size={17} isOnInk={isOpen} />
      <View style={styles.keyWords}>
        <AppText role="keySentence" variant={isOpen ? "onInk" : "body"}>
          You are Curious Otter here.
        </AppText>
      </View>
    </>
  );
}

/** The key's surface at rest and open, wide and narrow. */
function Keys() {
  const styles = useStyles();
  return (
    <Section title="The key's surface">
      {[false, true].map((isOpen) => (
        <Sample key={String(isOpen)} label={isOpen ? "Open" : "At rest"}>
          <View style={styles.section}>
            <View style={styles.keyWide}>
              <KeySurface isOpen={isOpen}>
                <KeyContent isOpen={isOpen} />
              </KeySurface>
            </View>
            <View style={styles.keyNarrow}>
              <KeySurface isOpen={isOpen}>
                <KeyContent isOpen={isOpen} />
              </KeySurface>
            </View>
          </View>
        </Sample>
      ))}
    </Section>
  );
}

/** Every figure, ten to a row, telling `onMounted` the script time of its mount once it has committed. */
const FigureTable = memo(function FigureTable({
  onMounted,
}: {
  readonly onMounted: (ms: number) => void;
}) {
  const styles = useStyles();
  const [startedAt] = useState(() => performance.now());
  useLayoutEffect(() => {
    onMounted(performance.now() - startedAt);
  }, [onMounted, startedAt]);
  return (
    <View style={styles.section} testID="parts-figure-table">
      {FIGURE_ROWS.map((row) => (
        <View key={row.first} style={styles.figureRow}>
          <View style={styles.rowNumber}>
            <AppText variant="caption">{row.first}</AppText>
          </View>
          {row.numbers.map((number) => (
            <Figure key={number} number={number} size={CONVERSATION_WIDTH} />
          ))}
        </View>
      ))}
    </View>
  );
});

/** Every figure, with the time its mount took and a way to mount it again. */
function EveryFigure() {
  const [isShown, setIsShown] = useState(false);
  const [mountMs, setMountMs] = useState<number | null>(null);
  return (
    <Section title={`Every figure, 0 to ${String(FIGURE_FORMS - 1)}`}>
      <AppText variant="caption" testID="parts-figure-mount-ms">
        {mountMs === null
          ? "Not mounted."
          : `Mounted in ${mountMs.toFixed(1)} ms of script time, from the table's first render to the end of its commit.`}
      </AppText>
      <AppButton
        label={isShown ? "Take the figures down" : "Mount the figures"}
        kind="secondary"
        onPress={() => {
          if (isShown) setMountMs(null);
          setIsShown(!isShown);
        }}
        testID="parts-figure-toggle"
      />
      {isShown ? <FigureTable onMounted={setMountMs} /> : null}
    </Section>
  );
}

/** The board for the drawn parts: figures, the age gauge, the line's pieces, the knot, the state square and the key's surface. */
export function PartsBoard() {
  const styles = useStyles();
  return (
    <View style={styles.board}>
      <FiguresInEveryLook />
      <Gauges />
      <Lines />
      <Knots />
      <StateSquares />
      <Keys />
      <EveryFigure />
    </View>
  );
}
