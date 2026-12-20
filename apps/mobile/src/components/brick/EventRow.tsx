/**
 * What happens in a room between messages: people arriving and leaving, the
 * reader's own move, rooms joining, and the gaps in the talk, as one quiet
 * line each with no brick behind it.
 */

import { memo, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import type { QuietRow } from "../../lib/roomChange";
import type { MarkerRow, TranscriptTail } from "../../lib/transcriptRows";
import { BRICK_PAGE, TILE, EVENT_ROW } from "../../theme/parts/brick";
import { BRICK_PEOPLE } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickText } from "./BrickText";
import { Move } from "./Move";
import { PersonTile } from "./PersonTile";
import { useGround } from "./useGround";

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: EVENT_ROW.rowGap,
    paddingTop: BRICK_PAGE.eventTop,
    paddingBottom: EVENT_ROW.rowPadBottom,
  },
  tiles: { flexDirection: "row", gap: EVENT_ROW.tilesGap },
  words: { flexShrink: 1, paddingTop: EVENT_ROW.wordsPadTop },
  dots: { flexDirection: "row", gap: EVENT_ROW.dotsGap },
  dot: { width: EVENT_ROW.dotWidth, height: EVENT_ROW.dotHeight },
  hollow: { borderWidth: 1 },
  bricks: {
    width: EVENT_ROW.bricksWidth,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: EVENT_ROW.bricksGap,
  },
  brick: { width: EVENT_ROW.brickWidth, height: EVENT_ROW.brickHeight },
});

/** One quiet line: a sign, and words. */
function Line({
  sign,
  words,
  isSoft = false,
  isNew = false,
  testID,
  textID,
}: {
  readonly sign: ReactNode;
  readonly words: string;
  readonly isSoft?: boolean;
  readonly isNew?: boolean;
  readonly testID: string;
  readonly textID: string;
}) {
  const { text, soft } = useGround();
  return (
    <Move way="fall" isNew={isNew} style={styles.row} testID={testID}>
      {sign}
      <View style={styles.words}>
        <BrickText role="note" color={isSoft ? soft : text} testID={textID}>
          {words}
        </BrickText>
      </View>
    </Move>
  );
}

/** What changed in the reader's room, at the foot of the conversation. */
export const ChangeRow = memo(function ChangeRow({
  row,
  isNew,
}: {
  readonly row: QuietRow;
  /** Whether it happened while the conversation was looked at. */
  readonly isNew: boolean;
}) {
  if ("count" in row) {
    const isLeft = row.kind === "left";
    return (
      <Line
        sign={
          <View style={styles.tiles}>
            {row.figures.map((figure, i) => (
              <PersonTile
                key={i}
                figure={figure}
                isReader={false}
                isAway={isLeft}
                size={TILE.small}
              />
            ))}
          </View>
        }
        words={say(isLeft ? "change.left" : "change.arrived", {
          names: row.names,
          count: row.count,
        })}
        isNew={isNew}
        testID="quiet-row"
        textID="quiet-text"
      />
    );
  }
  const name = row.kind === "moved" ? row.names?.now : row.name;
  return name === undefined ? null : (
    <Line
      sign={<PersonTile figure={row.figure} isReader size={TILE.small} />}
      words={say("change.newName", { nickname: name })}
      isNew={isNew}
      testID="quiet-row"
      textID="quiet-text"
    />
  );
});

/** Rooms that joined, as four people's bricks in one wall. */
export const JoinRow = memo(function JoinRow({
  row,
  isNew,
}: {
  readonly row: Exclude<
    MarkerRow,
    {
      readonly sentence:
        "chat.pollOpened" | "chat.shout" | "chat.waves" | "chat.light";
    }
  >;
  readonly isNew: boolean;
}) {
  return (
    <Line
      sign={
        <View style={styles.bricks}>
          {BRICK_PEOPLE.map(({ face }) => (
            <View
              key={face}
              style={[styles.brick, { backgroundColor: face }]}
            />
          ))}
        </View>
      }
      words={
        row.sentence === "chat.merge.roomJoined"
          ? say(row.sentence, { count: row.count })
          : say(row.sentence)
      }
      isNew={isNew}
      testID="marker-row"
      textID="marker-text"
    />
  );
});

/** The dots of a stretch the app did not hear. */
const NOT_HEARD_DOTS = 3;

/** A gap in the talk: more dots the longer it was, hollow ones where the app was not listening, and when the talk went on. */
export const GapRow = memo(function GapRow({
  gap,
  timeAtMs,
}: {
  /** `null` for the time alone, over a first message. */
  readonly gap: TranscriptTail | null;
  readonly timeAtMs: number | null;
}) {
  const { soft } = useGround();
  if (timeAtMs === null) {
    return null;
  }
  const isHeard = gap?.kind !== "notHeard";
  const dots =
    gap === null ? 0 : gap.kind === "silence" ? gap.ticks : NOT_HEARD_DOTS;
  return (
    <Line
      sign={
        dots === 0 ? null : (
          <View style={styles.dots}>
            {Array.from({ length: dots }, (_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  isHeard
                    ? { backgroundColor: soft }
                    : [styles.hollow, { borderColor: soft }],
                ]}
              />
            ))}
          </View>
        )
      }
      words={say("line.time", { atMs: timeAtMs })}
      isSoft
      testID="gap-row"
      textID="message-time"
    />
  );
});
