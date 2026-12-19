/**
 * How anything a member puts in the conversation is laid out: their tile at
 * their side of the page, the reader's on the right, and what they said on a
 * brick beside it. A voice note and a poll run on to the edge of the phone.
 */

import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { BRICK, BRICK_PAGE, JOINT, TILE } from "../../theme/parts/brick";
import { say } from "../../wording";
import { Move } from "./Move";
import { PersonTile } from "./PersonTile";

/** Who said something. */
export interface Speaker {
  /** `null` when never seen in this room. */
  readonly name: string | null;
  readonly figure: number;
  readonly isReader: boolean;
}

/** Props of `MessageRun`. */
export interface MessageRunProps {
  readonly speaker: Speaker;
  /** Whether it begins the speaker's run, with their tile. */
  readonly isHead: boolean;
  /** Whether the brick runs to the edge of the phone. */
  readonly isWide?: boolean;
  /** Whether it has just come, so that the tile comes in with it. */
  readonly isNew?: boolean;
  readonly children: ReactNode;
  readonly testID: string;
}

const styles = StyleSheet.create({
  run: { flexDirection: "row", gap: JOINT, paddingTop: JOINT },
  head: { paddingTop: BRICK_PAGE.runTop },
  own: { flexDirection: "row-reverse" },
  tile: { width: TILE.message },
  bricks: { alignItems: "flex-start", flexShrink: 1 },
  ownBricks: {
    alignItems: "flex-end",
    flexShrink: 1,
    maxWidth: BRICK.ownShare,
  },
  wide: { flex: 1, marginRight: -BRICK_PAGE.side },
  ownWide: { flex: 1, marginLeft: -BRICK_PAGE.side },
});

/** One thing a member said, beside their tile. */
export function MessageRun({
  speaker: { name, figure, isReader },
  isHead,
  isWide = false,
  isNew = false,
  children,
  testID,
}: MessageRunProps) {
  const label =
    isReader && name !== null
      ? say("chat.member", { nickname: name, isReader, isAway: false })
      : undefined;
  return (
    <View
      style={[
        styles.run,
        isHead ? styles.head : null,
        isReader ? styles.own : null,
      ]}
      testID={testID}
    >
      <View style={styles.tile}>
        {isHead ? (
          <View accessible={label !== undefined} accessibilityLabel={label}>
            <Move way="pop" isNew={isNew}>
              <PersonTile
                figure={figure}
                isReader={isReader}
                size={TILE.message}
              />
            </Move>
          </View>
        ) : null}
      </View>
      <View
        style={
          isWide
            ? isReader
              ? styles.ownWide
              : styles.wide
            : isReader
              ? styles.ownBricks
              : styles.bricks
        }
      >
        {children}
      </View>
    </View>
  );
}
