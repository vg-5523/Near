/**
 * The signs of the voice memo keys, drawn from blocks: the microphone, the
 * bin, the arrow that sends, and the play and pause signs. The app holds no
 * icon font and no drawing library. A sign says nothing to a screen reader:
 * the key it stands in has the words.
 */

import { View, type ViewStyle } from "react-native";
import {
  GLYPHS,
  GLYPH_BOX,
  PLAY_GLYPH,
  type GlyphPiece,
} from "../theme/parts/voice";
import { themedStyles } from "../theme/themedStyles";
import { useTheme } from "../theme/ThemeProvider";

/** Props of `VoiceGlyph`. */
export interface VoiceGlyphProps {
  readonly kind: keyof typeof GLYPHS | "play";
  readonly color: "ink" | "paper" | "grey";
}

const useStyles = themedStyles(() => ({
  box: { width: GLYPH_BOX, height: GLYPH_BOX },
  piece: { position: "absolute" },
  triangle: {
    position: "absolute",
    left: PLAY_GLYPH.left,
    top: PLAY_GLYPH.top,
    width: 0,
    height: 0,
    borderTopWidth: PLAY_GLYPH.half,
    borderBottomWidth: PLAY_GLYPH.half,
    borderLeftWidth: PLAY_GLYPH.width,
    borderTopColor: "transparent",
    borderBottomColor: "transparent",
  },
}));

function pieceStyle(piece: GlyphPiece, color: string): ViewStyle {
  const { kind, left, top, width, height, turnedDeg } = piece;
  const [topLeft, topRight, bottomRight, bottomLeft] = piece.corners ?? [
    0, 0, 0, 0,
  ];
  const [above, right, below, before] = piece.sides ?? [0, 0, 0, 0];
  return {
    left,
    top,
    width,
    height,
    borderTopLeftRadius: topLeft,
    borderTopRightRadius: topRight,
    borderBottomRightRadius: bottomRight,
    borderBottomLeftRadius: bottomLeft,
    ...(kind === "fill"
      ? { backgroundColor: color }
      : {
          borderColor: color,
          borderTopWidth: above,
          borderRightWidth: right,
          borderBottomWidth: below,
          borderLeftWidth: before,
        }),
    ...(turnedDeg === undefined
      ? {}
      : { transform: [{ rotate: `${String(turnedDeg)}deg` }] }),
  };
}

/** A sign, in one of the theme's colours. */
export function VoiceGlyph({ kind, color }: VoiceGlyphProps) {
  const styles = useStyles();
  const drawn = useTheme().palette[color];
  return (
    <View style={styles.box} pointerEvents="none" aria-hidden>
      {kind === "play" ? (
        <View style={[styles.triangle, { borderLeftColor: drawn }]} />
      ) : (
        GLYPHS[kind].map((piece, i) => (
          <View key={i} style={[styles.piece, pieceStyle(piece, drawn)]} />
        ))
      )}
    </View>
  );
}
