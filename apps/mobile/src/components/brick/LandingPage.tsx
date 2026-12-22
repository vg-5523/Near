/**
 * The first page, before the phone asks for its location: what Blip is, the
 * three things to know, each on a band of colour, and the one key to go on.
 */

import { memo, type ReactNode } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import Animated from "react-native-reanimated";
import type { IntroPart } from "../../lib/introPage";
import type { RoomPageActions } from "../../lib/roomPage";
import { JOINT, SMALL_PAGE, LANDING } from "../../theme/parts/brick";
import { LANDING_FALLS, MOTION_EVERY_MS } from "../../theme/parts/motion";
import { BRICK_FIXED, BRICK_PEOPLE, BRICK_YOU } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickText } from "./BrickText";
import { Move, useKeyTravel } from "./Move";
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

/** The app's mark: five places taken, one of them by someone green and one by someone pink. It is built from the foot up. */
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
  return (
    <Move
      way="drop"
      delayMs={delayMs}
      style={[styles.band, { backgroundColor: color }]}
    >
      <BrickText role="band" color={BRICK_FIXED.ink} testID={testID}>
        {words}
      </BrickText>
    </Move>
  );
}

/** The face of the key to go on, down on the page while it `isPressed`. */
function GoOnFace({
  isPressed,
  children,
}: {
  readonly isPressed: boolean;
  readonly children: ReactNode;
}) {
  return (
    <Animated.View style={[styles.keyFace, useKeyTravel(isPressed, EDGE)]}>
      {children}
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
  return (
    <Move way="rise" delayMs={LANDING_FALLS.keyMs}>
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
            <GoOnFace isPressed={pressed}>
              <View style={styles.keyWord}>
                <BrickText role="goOn" color={BRICK_FIXED.ink}>
                  {word}
                </BrickText>
              </View>
              <Move
                way="pop"
                delayMs={LANDING_FALLS.signMs}
                style={styles.keySign}
              >
                <PixelIcon name="arrow" height={32} color={BRICK_YOU.face} />
              </Move>
            </GoOnFace>
          </>
        )}
      </Pressable>
    </Move>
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
            <Move
              key={i}
              way="square"
              delayMs={(MARK.length - 1 - i) * MOTION_EVERY_MS.mark}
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
            delayMs={
              LANDING_FALLS.firstMs +
              (sentences.length - 1 - i) * LANDING_FALLS.everyMs
            }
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
