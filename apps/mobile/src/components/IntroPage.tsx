/**
 * The first screen, before the location question: what the app does, what it
 * does with the reader's location, the promise, and Continue, which leads on
 * to the system's question (`.e-intro`, the script's `introPage`).
 *
 * The reader's dotted thread runs down the gutter from under the empty head,
 * with a knot beside each sentence, and turns at the foot into Continue, as
 * the room's line turns into the line a person writes on. The headline names
 * the app, and stops growing at its role's largest size. The last sentence,
 * the promise, stands in the foot directly over Continue, so the two stay on
 * the screen at any text size; the words above them scroll when they are
 * longer than the space they have, at a large text or on a small phone, and
 * are never cut, where the mockup's are hidden past its edge. A knot is drawn
 * over the thread and its turn.
 *
 * A knot stands beside its sentence's first line: in a box as high as that
 * line as drawn (`drawnLineHeight`), at its place in a box of the line's
 * height at a text scale of 1, centred, as the marks of the page with no
 * room stand; at a larger text it moves down by half of what the line grew.
 *
 * It lies over the whole page, the page's insets included, so it keeps clear
 * of them itself: by `insets` when it is handed them, and otherwise by none
 * at the top, where the root layout already keeps every screen under the
 * status bar, and the safe area's at the foot, which is what the room screen
 * hands the page.
 *
 * Nothing pressable lies under the debug corner at the page's top left. It
 * carries `intro`; its parts carry `empty-head`, `thread`, `intro-headline`,
 * `intro-sentence`, `intro-promise`, each knot `knot`, `intro-turn` and
 * `continue`.
 */

import { memo } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { drawnLineHeight } from "../lib/composerHeight";
import type { IntroSentence } from "../lib/introPage";
import type {
  PageInsets,
  RoomPageActions,
  RoomPageModel,
} from "../lib/roomPage";
import { THREAD } from "../theme/parts/beforeRoom";
import { KNOT_PLACE } from "../theme/parts/drawn";
import { INTRO_BODY, INTRO_FOOT, INTRO_KNOT } from "../theme/parts/intro";
import { PRIMARY_PRESS } from "../theme/parts/shared";
import { themedStyles } from "../theme/themedStyles";
import {
  PAGE,
  ROOM_LINE_LEFT,
  STROKE,
  TURN,
  TYPE,
  pressedOpacity,
} from "../theme/tokens";
import { say } from "../wording";
import { AppText } from "./AppText";
import { EmptyHead } from "./EmptyHead";
import { Knot } from "./Knot";
import { LineSegment, LineTurn } from "./LineSegment";
import { isScrollBarShown } from "./transcriptScrollBar";

/** Props of `IntroPage`. */
export interface IntroPageProps {
  readonly intro: NonNullable<RoomPageModel["intro"]>;
  readonly actions: RoomPageActions;
  /**
   * The page's insets, which the screen keeps clear of. The gallery's board
   * hands its frame's; the room page hands none, and the screen then takes
   * the room screen's own.
   */
  readonly insets?: PageInsets;
}

/** The roles a sentence on the thread is set in: the sentences', and the promise's. */
type ThreadRole = "introSentence" | "introPromise";

const useStyles = themedStyles((theme) => ({
  page: { flex: 1, backgroundColor: theme.palette.paper },
  upper: { flex: 1 },
  // From under the empty head to the foot, where the turn goes on.
  thread: {
    position: "absolute",
    left: ROOM_LINE_LEFT,
    top: THREAD.top,
    bottom: 0,
    width: STROKE.line,
  },
  body: { flex: 1 },
  bodyContent: {
    paddingTop: INTRO_BODY.top,
    paddingRight: INTRO_BODY.right,
    gap: INTRO_BODY.gap,
  },
  headline: { paddingLeft: INTRO_BODY.wordsLeft },
  list: { gap: INTRO_BODY.listGap },
  onThread: { paddingLeft: INTRO_BODY.wordsLeft },
  // As high as the sentence's first line as drawn, the phone's own scale included.
  knotLine_introSentence: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    height: drawnLineHeight(TYPE.introSentence, theme),
    justifyContent: "center",
  },
  knotLine_introPromise: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    height: drawnLineHeight(TYPE.introPromise, theme),
    justifyContent: "center",
  },
  // As high as that line at a text scale of 1: the knot's place is in it.
  knotBox_introSentence: { height: TYPE.introSentence.line },
  knotBox_introPromise: { height: TYPE.introPromise.line },
  knot: {
    position: "absolute",
    left: KNOT_PLACE.readerLeft,
    top: INTRO_KNOT.top,
  },
  foot: { paddingRight: PAGE.sheetSide, paddingBottom: INTRO_FOOT.bottom },
  turn: {
    position: "absolute",
    left: ROOM_LINE_LEFT,
    top: 0,
    bottom: INTRO_FOOT.turnBottom,
    width: INTRO_FOOT.wordsLeft - ROOM_LINE_LEFT,
  },
  promise: { marginBottom: INTRO_FOOT.promiseGap },
  // The primary block, as high as the mockup's Continue.
  continue: {
    marginLeft: INTRO_FOOT.wordsLeft,
    minHeight: INTRO_FOOT.continueHeight,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: PRIMARY_PRESS.padX,
    backgroundColor: theme.palette.ink,
    borderBottomLeftRadius: TURN.block,
  },
  pressed: { opacity: pressedOpacity },
  // The word sits in its own box, so a long word wraps inside the press.
  word: { flexShrink: 1 },
}));

/** A sentence on the reader's thread, with its knot beside the first line. */
function OnThread({
  role,
  sentence,
  testID,
}: {
  readonly role: ThreadRole;
  readonly sentence: IntroSentence | "intro.promise";
  readonly testID: string;
}) {
  const styles = useStyles();
  return (
    <View style={styles.onThread}>
      <View style={styles[`knotLine_${role}`]}>
        <View style={styles[`knotBox_${role}`]}>
          <View style={styles.knot}>
            <Knot kind="reader" />
          </View>
        </View>
      </View>
      <AppText role={role} testID={testID}>
        {say(sentence)}
      </AppText>
    </View>
  );
}

function IntroPageView({ intro, actions, insets }: IntroPageProps) {
  const styles = useStyles();
  const safeBottom = useSafeAreaInsets().bottom;
  const kept = insets ?? { top: 0, bottom: safeBottom };
  return (
    <View
      style={[
        styles.page,
        { paddingTop: kept.top, paddingBottom: kept.bottom },
      ]}
      testID="intro"
    >
      <View style={styles.upper}>
        <View style={styles.thread}>
          <LineSegment
            kind="dotted"
            direction="upright"
            length="fill"
            testID="thread"
          />
        </View>
        <EmptyHead />
        <ScrollView
          style={styles.body}
          contentContainerStyle={styles.bodyContent}
          showsVerticalScrollIndicator={isScrollBarShown}
        >
          <View style={styles.headline}>
            <AppText role="introHeadline" testID="intro-headline">
              {say(intro.headline)}
            </AppText>
          </View>
          <View style={styles.list}>
            {intro.sentences.map((sentence) => (
              <OnThread
                key={sentence}
                role="introSentence"
                sentence={sentence}
                testID="intro-sentence"
              />
            ))}
          </View>
        </ScrollView>
      </View>
      <View style={styles.foot}>
        <View style={styles.turn} pointerEvents="none">
          <LineTurn
            kind="dotted"
            width="fill"
            height="fill"
            testID="intro-turn"
          />
        </View>
        <View style={styles.promise}>
          <OnThread
            role="introPromise"
            sentence={intro.promise}
            testID="intro-promise"
          />
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={actions.goOn}
          testID="continue"
          style={({ pressed }) => [styles.continue, pressed && styles.pressed]}
        >
          <View style={styles.word}>
            <AppText role="keyPrimary" variant="onInk">
              {say(intro.goOn)}
            </AppText>
          </View>
        </Pressable>
      </View>
    </View>
  );
}

/** The first screen, drawn again only when its part, the actions or the insets change. */
export const IntroPage = memo(IntroPageView);
