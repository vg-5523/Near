/**
 * The strip over the top of the conversation that says where the reader
 * stands with the app when it is not simply fine: its state square, its
 * sentence and its key, on a band of paper so it covers what it lies on.
 *
 * Three tones, as the model gives them. Quiet: a raised strip outlined dashed
 * in grey, its words grey. Warning: outlined in ink, its words in ink and
 * bold. Danger: filled with ink, its words, its square and its key's ground in
 * paper. The dashed outline is drawn as pieces at the lengths `BROKEN_LINE`
 * gives a line `STROKE.edge` wide, from the strip's laid-out size: a dashed
 * border is drawn with longer dashes on Android than in a browser. The square
 * stands centred on the words, as the key does.
 *
 * The strip's part names its key by its action; the key's word is keyed by
 * that action here, beside what it calls. The part holds one sentence: a
 * stand-in, `report`, which the gallery's board gives and the room page never
 * does, shows the last report's sentence under the connection's.
 *
 * Owns: the strip's size as last laid out, for its dashed outline.
 */

import { memo, useCallback, useMemo, useState } from "react";
import { Pressable, View, type LayoutChangeEvent } from "react-native";
import type { ReportSentence } from "../lib/chatSummary";
import { dashesOf, straightPieces } from "../lib/brokenLine";
import type { RoomPageActions } from "../lib/roomPage";
import type { Standing, StripAction, StripTone } from "../lib/standing";
import { STRIP } from "../theme/parts/composer";
import { PRIMARY_PRESS } from "../theme/parts/shared";
import { themedStyles } from "../theme/themedStyles";
import { PAGE, PRESS_MIN, STROKE, TURN, pressedOpacity } from "../theme/tokens";
import { say } from "../wording";
import { AppText, type TextVariant } from "./AppText";
import { StateSquare } from "./StateSquare";

/** What the strip's part does not carry, which the gallery's board hands in its stead; the room page never does. */
export interface StripStandIns {
  /** The last report's sentence, drawn under the connection's; none when absent or `null`. */
  readonly report?: ReportSentence | null;
}

/** Props of `StandingStrip`. */
export interface StandingStripProps {
  readonly strip: Standing & StripStandIns;
  readonly actions: RoomPageActions;
}

const EDGE_DASHES = dashesOf(STROKE.edge);

const useStyles = themedStyles((theme) => ({
  band: {
    paddingTop: STRIP.bandTop,
    paddingHorizontal: PAGE.inset,
    paddingBottom: PAGE.inset,
    backgroundColor: theme.palette.paper,
  },
  strip: {
    flexDirection: "row",
    alignItems: "center",
    gap: STRIP.gap,
    paddingHorizontal: STRIP.padX,
    paddingVertical: STRIP.padY,
    borderWidth: STROKE.edge,
  },
  // The dashes are drawn over a border the strip's own colour, so the words
  // stand where a solid border would put them.
  quiet: {
    backgroundColor: theme.palette.raised,
    borderColor: theme.palette.raised,
  },
  warning: {
    backgroundColor: theme.palette.raised,
    borderColor: theme.palette.ink,
  },
  danger: {
    backgroundColor: theme.palette.ink,
    borderColor: theme.palette.ink,
  },
  words: { flex: 1, gap: STRIP.sentenceGap },
  outline: {
    position: "absolute",
    left: -STROKE.edge,
    top: -STROKE.edge,
    right: -STROKE.edge,
    bottom: -STROKE.edge,
  },
  dash: { position: "absolute", backgroundColor: theme.palette.grey },
  key: {
    minHeight: PRESS_MIN,
    minWidth: PRESS_MIN,
    paddingHorizontal: PRIMARY_PRESS.padX,
    alignItems: "center",
    justifyContent: "center",
    borderBottomLeftRadius: TURN.block,
  },
  keyOnRaised: { backgroundColor: theme.palette.ink },
  keyOnInk: { backgroundColor: theme.palette.paper },
  pressed: { opacity: pressedOpacity },
}));

/** The colour of a tone's words. */
const WORDS: Readonly<Record<StripTone, TextVariant>> = {
  quiet: "caption",
  warning: "body",
  danger: "onInk",
};

/** The callback each key calls. */
const PRESSES: Readonly<
  Record<StripAction, (actions: RoomPageActions) => () => void>
> = {
  connectHere: (actions) => actions.connectHere,
};

/** The code of a key's word. */
type StripKeyWord = "strip.useHere";

/** The word each key says. */
const KEY_WORDS: Readonly<Record<StripAction, StripKeyWord>> = {
  connectHere: "strip.useHere",
};

/** A box's size once laid out. */
interface Size {
  readonly width: number;
  readonly height: number;
}

/** The quiet strip's dashed outline, round a box `size` big from its outer edge, in pieces. */
const DashedOutline = memo(function DashedOutline({
  size,
}: {
  readonly size: Size;
}) {
  const styles = useStyles();
  const pieces = useMemo(() => {
    const { width, height } = size;
    const across = straightPieces(width, "across", EDGE_DASHES);
    const upright = straightPieces(height, "upright", EDGE_DASHES);
    return [
      ...across,
      ...across.map((piece) => ({ ...piece, top: height - STROKE.edge })),
      ...upright,
      ...upright.map((piece) => ({ ...piece, left: width - STROKE.edge })),
    ];
  }, [size]);
  return (
    <View style={styles.outline} pointerEvents="none">
      {pieces.map((piece, i) => (
        // A piece's place round the outline is its identity.
        <View key={i} style={[styles.dash, piece]} />
      ))}
    </View>
  );
});

/** The strip's key, the primary press, its ground in paper on an ink strip. */
function StripKey({
  word,
  isOnInk,
  onPress,
}: {
  readonly word: string;
  readonly isOnInk: boolean;
  readonly onPress: () => void;
}) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.key,
        isOnInk ? styles.keyOnInk : styles.keyOnRaised,
        pressed && styles.pressed,
      ]}
      testID="strip-key"
    >
      <AppText role="keyPrimary" variant={isOnInk ? "body" : "onInk"}>
        {word}
      </AppText>
    </Pressable>
  );
}

/** The standing strip. */
export function StandingStrip({ strip, actions }: StandingStripProps) {
  const styles = useStyles();
  const [size, setSize] = useState<Size | null>(null);
  const onLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize((was) =>
      was !== null && was.width === width && was.height === height
        ? was
        : { width, height },
    );
  }, []);
  const { tone, action, report } = strip;
  const isOnInk = tone === "danger";
  const words = WORDS[tone];
  return (
    <View style={styles.band}>
      <View
        style={[styles.strip, styles[tone]]}
        onLayout={onLayout}
        testID="standing-strip"
      >
        {tone === "quiet" && size !== null ? (
          <DashedOutline size={size} />
        ) : null}
        <StateSquare kind={strip.square} place="strip" isOnInk={isOnInk} />
        <View style={styles.words}>
          <AppText
            role={tone === "quiet" ? "strip" : "stripStrong"}
            variant={words}
          >
            {say(strip.sentence)}
          </AppText>
          {report === undefined || report === null ? null : (
            <AppText role="strip" variant={words}>
              {say(report)}
            </AppText>
          )}
        </View>
        {action === null ? null : (
          <StripKey
            word={say(KEY_WORDS[action])}
            isOnInk={isOnInk}
            onPress={PRESSES[action](actions)}
          />
        )}
      </View>
    </View>
  );
}
