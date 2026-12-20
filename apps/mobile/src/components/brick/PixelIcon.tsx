/** The room page's signs, drawn in square blocks like everything else on it, with no picture files. */

import { memo } from "react";
import { PixelRatio, StyleSheet, View } from "react-native";

/** Each sign, a row of blocks to a word. */
const SIGNS = {
  arrow: "0001000 0001100 1111110 1111111 1111110 0001100 0001000",
  down: "0011100 0011100 0011100 1111111 0111110 0011100 0001000",
  play: "1000 1100 1110 1111 1110 1100 1000",
  pause: "11011 11011 11011 11011 11011 11011 11011",
  mic: "0011100 0011100 0011100 1011101 1011101 1100011 0111110 0001000 0011100",
  close: "1100011 1110111 0111110 0011100 0111110 1110111 1100011",
  polls: "0000011 0000011 0011011 0011011 1111011 1111011 1111011",
  shout:
    "000000100 000011100 111111101 111111101 111111101 000011100 011000100 011000000",
  add: "00100 00100 11111 00100 00100",
  wave: "001010100 001010101 001010101 101010101 111111111 011111111 001111110",
  light: "0001000 0100010 0011100 1011101 0011100 0100010 0001000",
  heart: "0110110 1111111 1111111 0111110 0011100 0001000",
} as const;

/** The name of a sign. */
export type SignName = keyof typeof SIGNS;

/** Blocks side by side in one row, drawn as one. */
interface Run {
  readonly row: number;
  readonly from: number;
  readonly length: number;
}

/** A sign's blocks, gathered into runs, and its size in blocks. */
interface DrawnSign {
  readonly rows: number;
  readonly columns: number;
  readonly runs: readonly Run[];
}

function drawn(blocks: string): DrawnSign {
  const rows = blocks.split(" ");
  return {
    rows: rows.length,
    columns: rows[0]?.length ?? 0,
    runs: rows.flatMap((row, i) =>
      [...row.matchAll(/1+/g)].map((run) => ({
        row: i,
        from: run.index,
        length: run[0].length,
      })),
    ),
  };
}

const DRAWN = Object.fromEntries(
  Object.entries(SIGNS).map(([name, blocks]) => [name, drawn(blocks)]),
) as Readonly<Record<SignName, DrawnSign>>;

const styles = StyleSheet.create({ run: { position: "absolute" } });

/** The sign `name`, `height` high, in `color`. A screen reader is not told of it: the key it stands on has a label. */
export const PixelIcon = memo(function PixelIcon({
  name,
  height,
  color,
}: {
  readonly name: SignName;
  readonly height: number;
  readonly color: string;
}) {
  const { rows, columns, runs } = DRAWN[name];
  const block = height / rows;
  const at = (blocks: number) => PixelRatio.roundToNearestPixel(blocks * block);
  return (
    <View style={{ width: at(columns), height: at(rows) }} aria-hidden>
      {runs.map(({ row, from, length }) => (
        <View
          key={`${String(row)}.${String(from)}`}
          style={[
            styles.run,
            {
              left: at(from),
              top: at(row),
              width: at(from + length) - at(from),
              height: at(row + 1) - at(row),
              backgroundColor: color,
            },
          ]}
        />
      ))}
    </View>
  );
});
