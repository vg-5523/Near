/**
 * The page of a reader who is paused: they are in no room, the app tells
 * nobody where they are, and the key that takes them back, with the time left
 * until it may be pressed.
 */

import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { MotionContext, useReducedMotion } from "../../hooks/useReducedMotion";
import { resumeWaitMs } from "../../lib/pause";
import { PAUSED } from "../../theme/parts/brick";
import { PAGE_GREATEST_WIDTH } from "../../theme/parts/page";
import { say } from "../../wording";
import { BrickKey } from "./BrickKey";
import { NOBODY_YET, StandingPage } from "./NoRoomPage";
import { useGround } from "./useGround";

const CLOCK_MS = 1_000;

/** Props of `PausedPage`. */
export interface PausedPageProps {
  /** When the pause began, by the phone's clock. */
  readonly atMs: number;
  readonly goOn: () => void;
  /** Held clear at the page's foot, for the phone's own bar. */
  readonly bottomInset: number;
}

const styles = StyleSheet.create({
  around: { flex: 1, alignItems: "center" },
  column: { flex: 1, width: "100%", maxWidth: PAGE_GREATEST_WIDTH },
  key: { paddingHorizontal: PAUSED.keyPadX, paddingTop: PAUSED.keyPadTop },
});

/** How long is left of the wait, brought up to date every second. */
function useWaitMs(atMs: number): number {
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, CLOCK_MS);
    return () => {
      clearInterval(timer);
    };
  }, []);
  return resumeWaitMs(atMs, nowMs);
}

/** The page of a reader who is paused. */
export function PausedPage({ atMs, goOn, bottomInset }: PausedPageProps) {
  const waitMs = useWaitMs(atMs);
  return (
    <MotionContext value={useReducedMotion()}>
      <View
        style={[
          styles.around,
          {
            backgroundColor: useGround().bar,
            paddingBottom: bottomInset,
          },
        ]}
      >
        <View style={styles.column}>
          <StandingPage
            headline={say("pause.head")}
            sentences={[say("pause.why")]}
            places={{
              figure: NOBODY_YET,
              isPlaced: true,
              isOut: true,
              isLooking: false,
            }}
            testID="paused"
          >
            <View style={styles.key}>
              <BrickKey
                look="go"
                size="large"
                word={
                  waitMs === 0
                    ? say("pause.goOn")
                    : say("pause.goOnIn", { waitMs })
                }
                isDisabled={waitMs > 0}
                onPress={goOn}
                testID="pause-go-on"
              />
            </View>
          </StandingPage>
        </View>
      </View>
    </MotionContext>
  );
}
