/**
 * The reader's phone while it is lit (`docs/specs/018-light-up.md`, rules 3
 * and 4): one steady colour from edge to edge, the room's name large enough to
 * read from across it, and how long is left. The reader's own name is shown
 * only while they choose it, and nobody is told that they did.
 *
 * The phone is kept from going dark by itself while this stands, where it can
 * be. The page goes when the light's time is over, whether the server has said
 * so or not.
 */

import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import { useEffect, useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { useBackToClose } from "../../hooks/useBackToClose";
import { usePanelClock } from "../../hooks/useRoomPolls";
import { BRICK_LONG_NAME, LIT_PAGE } from "../../theme/parts/brick";
import { useTheme } from "../../theme/ThemeProvider";
import { BRICK_FIXED, BRICK_PEOPLE, BRICK_TYPE } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickKey } from "./BrickKey";
import { BrickText } from "./BrickText";

/** Props of `LitPage`. */
export interface LitPageProps {
  readonly roomName: string;
  /** The reader's own name in the room. */
  readonly name: string;
  readonly count: number;
  readonly colour: number;
  readonly endsAtMs: number;
  /** How long it is lit for in all: the most it says is left, where the phone's clock is a little off the server's. */
  readonly litMs: number;
  readonly goDark: () => void;
  readonly bottomInset: number;
}

const AWAKE_TAG = "lit";

const styles = StyleSheet.create({
  page: {
    ...StyleSheet.absoluteFill,
    justifyContent: "space-between",
    paddingHorizontal: LIT_PAGE.padX,
    paddingTop: LIT_PAGE.padTop,
  },
  names: { gap: LIT_PAGE.nameGap },
  foot: { gap: LIT_PAGE.footGap, paddingBottom: LIT_PAGE.padBottom },
  keys: { gap: LIT_PAGE.keysGap, paddingTop: LIT_PAGE.keysPadTop },
});

/** Keeps the phone's screen on while the page stands; a phone or browser that refuses goes dark by its own rules. */
function useAwake(): void {
  useEffect(() => {
    const isAwake = activateKeepAwakeAsync(AWAKE_TAG).then(
      () => true,
      () => false,
    );
    return () => {
      void isAwake.then(async (wasKept) => {
        if (wasKept) {
          await deactivateKeepAwake(AWAKE_TAG);
        }
      });
    };
  }, []);
}

/** The largest face the longest word of the room's name fits in, so that none is broken. */
function useNameRole(roomName: string): "votesMost" | "headline" {
  const { width } = useWindowDimensions();
  const { fontScale } = useTheme();
  const { size, largest } = BRICK_TYPE.votesMost;
  const letters = Math.max(...roomName.split(" ").map((word) => word.length));
  const wordWidth =
    letters * LIT_PAGE.letterShare * Math.min(size * fontScale, largest.size);
  return wordWidth > width - 2 * LIT_PAGE.padX ? "headline" : "votesMost";
}

/** The whole screen in the room's colour. */
export function LitPage({
  roomName,
  name,
  count,
  colour,
  endsAtMs,
  litMs,
  goDark,
  bottomInset,
}: LitPageProps) {
  useAwake();
  useBackToClose(goDark);
  const [isNamed, setIsNamed] = useState(false);
  const nameRole = useNameRole(roomName);
  const leftMs = Math.min(litMs, endsAtMs - usePanelClock());
  if (leftMs <= 0) {
    return null;
  }
  const { face } =
    BRICK_PEOPLE[colour % BRICK_PEOPLE.length] ?? BRICK_PEOPLE[0];
  return (
    <View
      style={[
        styles.page,
        { backgroundColor: face, paddingBottom: bottomInset },
      ]}
      role="dialog"
      aria-modal
      accessibilityViewIsModal
      aria-label={say("light.count", { count })}
      testID="lit-page"
    >
      <View style={styles.names}>
        <BrickText role={nameRole} color={BRICK_FIXED.ink} testID="lit-room">
          {roomName}
        </BrickText>
        {isNamed ? (
          <BrickText
            role={name.length > BRICK_LONG_NAME ? "headlineNarrow" : "headline"}
            color={BRICK_FIXED.ink}
            testID="lit-name"
          >
            {name}
          </BrickText>
        ) : null}
      </View>
      <View style={styles.foot}>
        <BrickText role="votes" color={BRICK_FIXED.ink} testID="lit-count">
          {say("light.count", { count })}
        </BrickText>
        <BrickText role="strong" color={BRICK_FIXED.ink} testID="lit-left">
          {say("light.left", { leftMs })}
        </BrickText>
        <View style={styles.keys}>
          <BrickKey
            look="quiet"
            word={say(isNamed ? "light.hideName" : "light.showName")}
            onPress={() => {
              setIsNamed(!isNamed);
            }}
            testID="lit-show-name"
          />
          <BrickKey
            look="white"
            size="large"
            word={say("light.dark")}
            onPress={goDark}
            testID="lit-dark"
          />
        </View>
      </View>
    </View>
  );
}
