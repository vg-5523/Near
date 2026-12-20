/**
 * The line of a light the room was asked for (`docs/specs/018-light-up.md`,
 * rules 2 and 5): who asks and what it is, with the keys to say yes or no
 * while it stands, and how many lit up once it is over.
 */

import { memo, use, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { pairOf } from "../../lib/personLook";
import type { MarkerRow } from "../../lib/transcriptRows";
import { LIGHT_BRICK, TILE } from "../../theme/parts/brick";
import { BRICK_FIXED } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickKey } from "./BrickKey";
import { BrickText } from "./BrickText";
import { LifeContext } from "./lifeContext";
import { MessageRun } from "./MessageRun";
import { Move } from "./Move";
import { PixelIcon } from "./PixelIcon";

/** Props of `LightBrick`. */
export interface LightBrickProps {
  readonly row: Extract<MarkerRow, { readonly sentence: "chat.light" }>;
  /** Whether it came a moment ago. */
  readonly isNew: boolean;
}

const styles = StyleSheet.create({
  tile: {
    width: TILE.message,
    height: TILE.message,
    alignItems: "center",
    justifyContent: "center",
  },
  head: {
    paddingHorizontal: LIGHT_BRICK.padX,
    paddingTop: LIGHT_BRICK.padTop,
    paddingBottom: LIGHT_BRICK.padBottom,
    gap: LIGHT_BRICK.gap,
  },
  under: {
    paddingHorizontal: LIGHT_BRICK.padX,
    paddingTop: LIGHT_BRICK.underPadTop,
    paddingBottom: LIGHT_BRICK.underPadBottom,
    gap: LIGHT_BRICK.underGap,
  },
  keys: { flexDirection: "row", flexWrap: "wrap", gap: LIGHT_BRICK.keysGap },
});

/** What stands under the question, and the keys for it. */
function standingOf(
  { isOwn, stage, most }: LightBrickProps["row"],
  light: {
    readonly count: number;
    readonly isLit: boolean;
    readonly isYours: boolean;
  } | null,
  isDeclined: boolean,
): { readonly words: string; readonly keys: "answer" | "yes" | "back" | null } {
  if (light === null) {
    return {
      words:
        stage === "over"
          ? say("chat.light", { nickname: "", isOwn, stage, most })
          : say("light.passed"),
      keys: null,
    };
  }
  if (light.isYours && !isDeclined) {
    return light.isLit
      ? { words: say("light.count", light), keys: null }
      : { words: say("light.waiting"), keys: "back" };
  }
  if (isDeclined) {
    return { words: say("light.declined"), keys: "yes" };
  }
  return {
    words: light.isLit
      ? say("light.lit", { count: light.count })
      : say("light.why"),
    keys: "answer",
  };
}

function LightBrickView({ row, isNew }: LightBrickProps) {
  const { nickname, figure, isOwn, lightId } = row;
  const {
    life: { light, answerLight },
  } = use(LifeContext);
  const now = light?.now?.id === lightId ? light.now : null;
  const { words, keys } = standingOf(row, now, light?.isDeclined === true);
  const { face, deep } = pairOf(figure, isOwn);
  const yes: ReactNode = (
    <BrickKey
      look="go"
      size="small"
      word={say("light.yes")}
      onPress={() => {
        answerLight(true);
      }}
      testID="light-yes"
    />
  );
  const no = (word: "light.no" | "light.takeBack") => (
    <BrickKey
      look="quiet"
      size="small"
      word={say(word)}
      onPress={() => {
        answerLight(false);
      }}
      testID="light-no"
    />
  );
  return (
    <MessageRun
      speaker={{ name: nickname, figure, isReader: isOwn }}
      tile={
        <View style={[styles.tile, { backgroundColor: deep }]}>
          <PixelIcon name="light" height={LIGHT_BRICK.sign} color={face} />
        </View>
      }
      isHead
      isWide
      isNew={isNew}
      testID="marker-row"
    >
      <Move way={isOwn ? "rise" : "fall"} isNew={isNew}>
        <View style={[styles.head, { backgroundColor: face }]}>
          <BrickText role="sender" color={deep} testID="light-from">
            {say("light.asks", { nickname, isOwn, isPast: now === null })}
          </BrickText>
          <BrickText role="answer" color={BRICK_FIXED.ink} testID="marker-text">
            {say("light.question")}
          </BrickText>
        </View>
        <View
          style={[styles.under, { backgroundColor: deep }]}
          accessibilityLiveRegion="polite"
        >
          <BrickText
            role="body"
            color={BRICK_FIXED.white}
            testID="light-standing"
          >
            {words}
          </BrickText>
          {keys === null ? null : (
            <View style={styles.keys}>
              {keys === "back" ? (
                no("light.takeBack")
              ) : (
                <>
                  {yes}
                  {keys === "answer" ? no("light.no") : null}
                </>
              )}
            </View>
          )}
        </View>
      </Move>
    </MessageRun>
  );
}

/** A light the room was asked for. */
export const LightBrick = memo(LightBrickView);
