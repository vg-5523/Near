/**
 * The first page, before the phone asks for its location: what Near is, the
 * three things to know, each on a band of colour, and the one key to go on.
 */

import { memo } from "react";
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { useDropIn } from "../../hooks/useDropIn";
import type { IntroPart } from "../../lib/introPage";
import type { RoomPageActions } from "../../lib/roomPage";
import { DROP, JOINT, SMALL_PAGE, LANDING } from "../../theme/parts/brick";
import { BRICK_FIXED, BRICK_PEOPLE, BRICK_YOU } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickText } from "./BrickText";
import { PixelIcon } from "./PixelIcon";
import { useGround } from "./useGround";

/** Props of `LandingPage`. */
export interface LandingPageProps {
  readonly intro: IntroPart;
  readonly actions: RoomPageActions;
  readonly bottomInset: number;
}

/** The bands' colours, from the top. */
const BAND_PEOPLE = [0, 2, 1] as const;

/** When each band falls, and the key after them, from when the page opens. */
const FALLS = { firstMs: 200, everyMs: 120, keyMs: 750 } as const;

const EDGE = 8;

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingTop: LANDING.contentPadTop,
    paddingBottom: LANDING.contentPadBottom,
  },
  mark: {
    width: LANDING.markWidth,
    height: LANDING.markHeight,
    marginLeft: LANDING.markMarginLeft,
    marginBottom: LANDING.markMarginBottom,
  },
  markBrick: {
    position: "absolute",
    width: LANDING.markBrickWidth,
    height: LANDING.markBrickHeight,
  },
  headline: {
    paddingLeft: LANDING.headlinePadLeft,
    paddingRight: LANDING.headlinePadRight,
    paddingBottom: LANDING.headlinePadBottom,
  },
  space: { flexGrow: 1 },
  bands: { gap: JOINT },
  band: {
    paddingHorizontal: LANDING.bandPadX,
    paddingTop: LANDING.bandPadTop,
    paddingBottom: LANDING.bandPadBottom,
  },
  key: {
    marginTop: LANDING.keyMarginTop,
    marginHorizontal: LANDING.keyMarginX,
    paddingBottom: EDGE,
  },
  keyEdge: {
    position: "absolute",
    top: EDGE,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: BRICK_YOU.shade,
  },
  keyFace: {
    flexDirection: "row",
    backgroundColor: BRICK_YOU.face,
  },
  keyPressed: { transform: [{ translateY: EDGE }] },
  keyWord: {
    flex: 1,
    paddingLeft: LANDING.keyWordPadLeft,
    paddingTop: LANDING.keyWordPadTop,
    paddingBottom: LANDING.keyWordPadBottom,
  },
  keySign: {
    width: LANDING.keySignWidth,
    margin: LANDING.keySignMargin,
    marginLeft: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: BRICK_FIXED.ink,
  },
  next: { paddingHorizontal: LANDING.nextPadX, paddingTop: LANDING.nextPadTop },
});

/** The app's mark: five places taken, one of them by someone green and one by someone pink. */
const MARK = [
  { left: 0, top: 0, color: BRICK_FIXED.white },
  { left: 15, top: 0, color: BRICK_FIXED.white },
  { left: 30, top: 0, color: BRICK_FIXED.white },
  { left: 0, top: 15, color: BRICK_FIXED.white },
  { left: 15, top: 15, color: BRICK_PEOPLE[0].face },
  { left: 30, top: 30, color: BRICK_PEOPLE[1].face },
] as const;

/** One thing to know, falling into place after `delayMs`. */
function Band({
  words,
  color,
  delayMs,
  testID,
}: {
  readonly words: string;
  readonly color: string;
  readonly delayMs: number;
  readonly testID: string;
}) {
  const fall = useDropIn(true, { ...DROP, delayMs });
  return (
    <Animated.View style={[styles.band, { backgroundColor: color }, fall]}>
      <BrickText role="band" color={BRICK_FIXED.ink} testID={testID}>
        {words}
      </BrickText>
    </Animated.View>
  );
}

/** The key to go on: it stands up from the page, with an arrow. */
function GoOn({
  word,
  goOn,
}: {
  readonly word: string;
  readonly goOn: () => void;
}) {
  const fall = useDropIn(true, { ...DROP, delayMs: FALLS.keyMs });
  return (
    <Animated.View style={fall}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={word}
        onPress={goOn}
        style={styles.key}
        testID="continue"
      >
        {({ pressed }) => (
          <>
            <View style={styles.keyEdge} />
            <View style={[styles.keyFace, pressed ? styles.keyPressed : null]}>
              <View style={styles.keyWord}>
                <BrickText role="goOn" color={BRICK_FIXED.ink}>
                  {word}
                </BrickText>
              </View>
              <View style={styles.keySign}>
                <PixelIcon name="arrow" height={32} color={BRICK_YOU.face} />
              </View>
            </View>
          </>
        )}
      </Pressable>
    </Animated.View>
  );
}

function LandingPageView({ intro, actions, bottomInset }: LandingPageProps) {
  const { width, height } = useWindowDimensions();
  const isSmall = width < SMALL_PAGE.width || height < SMALL_PAGE.height;
  const sentences = [...intro.sentences, intro.promise];
  return (
    <ScrollView
      style={{ backgroundColor: useGround().bar }}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: LANDING.contentPadBottom + bottomInset },
      ]}
      testID="intro"
    >
      {isSmall ? null : (
        <View style={styles.mark} aria-hidden>
          {MARK.map(({ color, left, top }, i) => (
            <View
              key={i}
              style={[styles.markBrick, { left, top, backgroundColor: color }]}
            />
          ))}
        </View>
      )}
      <View style={styles.headline}>
        <BrickText
          role={isSmall ? "headlineNarrow" : "headline"}
          color={BRICK_FIXED.white}
          isHeading
          testID="intro-headline"
        >
          {say(intro.headline)}
        </BrickText>
      </View>
      <View style={styles.space} />
      <View style={styles.bands}>
        {sentences.map((sentence, i) => (
          <Band
            key={sentence}
            words={say(sentence)}
            color={BRICK_PEOPLE[BAND_PEOPLE[i] ?? 0].face}
            delayMs={FALLS.firstMs + i * FALLS.everyMs}
            testID={
              sentence === intro.promise ? "intro-promise" : "intro-sentence"
            }
          />
        ))}
      </View>
      <GoOn word={say(intro.goOn)} goOn={actions.goOn} />
      <View style={styles.next}>
        <BrickText role="strong" color={BRICK_FIXED.onInkSoft}>
          {say("intro.next")}
        </BrickText>
      </View>
    </ScrollView>
  );
}

/** The first page. */
export const LandingPage = memo(LandingPageView);
