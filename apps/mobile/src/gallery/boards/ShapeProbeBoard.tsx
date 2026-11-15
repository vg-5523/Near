/**
 * The gallery's shape probe: the shapes Lineage draws that React Native may
 * not draw as a browser does, each drawn two ways where there are two, so a
 * picture from a phone and one from a browser say which way looks alike in
 * both.
 *
 * A dashed side: one view's border with one side's width and the dashed style,
 * against dashes drawn as pieces. A turned corner on uneven borders (the
 * secondary press's L-turn, and the composer's dashed turn): one view's two
 * borders and one corner's radius, against a straight side, a straight foot and
 * a quarter of an even ring drawn as three pieces. The off press's dashed
 * outline with one turned corner; widths of 1, 1.5 and 2; a sheet's shadow, as
 * a box shadow and as Android's elevation; and the platform's underline and
 * strike.
 */

import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { AppButton } from "../../components/AppButton";
import { AppText } from "../../components/AppText";
import { GALLERY_SPACE, PROBE } from "../../theme/parts/gallery";
import { typeStyle } from "../../theme/theme";
import { themedStyles } from "../../theme/themedStyles";
import { useTheme } from "../../theme/ThemeProvider";
import { STROKE, TURN, TYPE } from "../../theme/tokens";

/** The pieces of a dashed foot, and of a dashed side. */
const DASHES = Array.from({ length: PROBE.dashCount }, (_, i) => i);
const SIDE_DASHES = Array.from({ length: PROBE.sideDashCount }, (_, i) => i);

const useStyles = themedStyles((theme) => ({
  board: { gap: GALLERY_SPACE.sectionGap },
  item: { gap: GALLERY_SPACE.rowGap },
  sample: {
    width: PROBE.sampleWidth,
    height: PROBE.sampleHeight,
    backgroundColor: theme.palette.paper,
  },
  tall: {
    width: PROBE.sampleWidth,
    height: PROBE.sideHeight,
    backgroundColor: theme.palette.paper,
  },
  // A dashed side as one view's border.
  dashedFoot: {
    borderBottomWidth: STROKE.line,
    borderStyle: "dashed",
    borderColor: theme.palette.line,
  },
  dashedSide: {
    borderLeftWidth: STROKE.line,
    borderStyle: "dashed",
    borderColor: theme.palette.line,
  },
  // A dashed side as pieces.
  dashRow: {
    position: "absolute",
    left: 0,
    bottom: 0,
    flexDirection: "row",
    gap: PROBE.dashGap,
  },
  dashColumn: {
    position: "absolute",
    left: 0,
    top: 0,
    gap: PROBE.dashGap,
  },
  dashAcross: {
    width: PROBE.dashLength,
    height: STROKE.line,
    backgroundColor: theme.palette.line,
  },
  dashDown: {
    width: STROKE.line,
    height: PROBE.dashLength,
    backgroundColor: theme.palette.line,
  },
  // The L-turn as one view's two borders and one radius.
  turnOneView: {
    borderLeftWidth: STROKE.line,
    borderBottomWidth: STROKE.line,
    borderColor: theme.palette.ink,
    borderBottomLeftRadius: TURN.key,
  },
  // The composer's dashed turn as one view.
  dashedTurnOneView: {
    borderLeftWidth: STROKE.line,
    borderBottomWidth: STROKE.line,
    borderStyle: "dashed",
    borderColor: theme.palette.line,
    borderBottomLeftRadius: TURN.block,
  },
  // The L-turn as three pieces: a side, a foot, and a quarter of an even ring.
  turnSide: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: TURN.key,
    width: STROKE.line,
    backgroundColor: theme.palette.ink,
  },
  turnFoot: {
    position: "absolute",
    left: TURN.key,
    right: 0,
    bottom: 0,
    height: STROKE.line,
    backgroundColor: theme.palette.ink,
  },
  turnCornerClip: {
    position: "absolute",
    left: 0,
    bottom: 0,
    width: TURN.key,
    height: TURN.key,
    overflow: "hidden",
  },
  turnRing: {
    position: "absolute",
    left: 0,
    top: -TURN.key,
    width: TURN.key + TURN.key,
    height: TURN.key + TURN.key,
    borderWidth: STROKE.line,
    borderRadius: TURN.key,
    borderColor: theme.palette.ink,
  },
  widths: { flexDirection: "row", gap: GALLERY_SPACE.rowGap },
  hair: { borderWidth: STROKE.hair, borderColor: theme.palette.ink },
  edge: { borderWidth: STROKE.edge, borderColor: theme.palette.ink },
  line: { borderWidth: STROKE.line, borderColor: theme.palette.ink },
  widthSample: {
    width: PROBE.sampleHeight,
    height: PROBE.sampleHeight,
    backgroundColor: theme.palette.paper,
  },
  shadowed: {
    width: PROBE.sampleWidth,
    height: PROBE.sampleHeight,
    backgroundColor: theme.palette.raised,
    boxShadow: [
      {
        offsetX: 0,
        offsetY: PROBE.shadowOffsetY,
        blurRadius: PROBE.shadowBlur,
        color: theme.palette.shadow,
      },
    ],
  },
  elevated: {
    width: PROBE.sampleWidth,
    height: PROBE.sampleHeight,
    backgroundColor: theme.palette.raised,
    elevation: PROBE.elevation,
  },
  shadowRoom: { paddingVertical: PROBE.shadowBlur },
  underline: { color: theme.palette.ink, textDecorationLine: "underline" },
  strike: { color: theme.palette.ink, textDecorationLine: "line-through" },
}));

/** One sample with its label above it. */
function Item({
  label,
  children,
}: {
  readonly label: string;
  readonly children: ReactNode;
}) {
  const styles = useStyles();
  return (
    <View style={styles.item}>
      <AppText variant="caption">{label}</AppText>
      {children}
    </View>
  );
}

function DashedFootAsPieces() {
  const styles = useStyles();
  return (
    <View style={styles.sample} testID="probe-dash-pieces">
      <View style={styles.dashRow}>
        {DASHES.map((i) => (
          <View key={i} style={styles.dashAcross} />
        ))}
      </View>
    </View>
  );
}

function DashedSideAsPieces() {
  const styles = useStyles();
  return (
    <View style={styles.tall} testID="probe-dash-side-pieces">
      <View style={styles.dashColumn}>
        {SIDE_DASHES.map((i) => (
          <View key={i} style={styles.dashDown} />
        ))}
      </View>
    </View>
  );
}

function TurnAsPieces() {
  const styles = useStyles();
  return (
    <View style={styles.sample} testID="probe-turn-pieces">
      <View style={styles.turnSide} />
      <View style={styles.turnFoot} />
      <View style={styles.turnCornerClip}>
        <View style={styles.turnRing} />
      </View>
    </View>
  );
}

/** The shape probe board. */
export function ShapeProbeBoard() {
  const theme = useTheme();
  const styles = useStyles();
  const text = typeStyle(TYPE.lifeName, theme);
  return (
    <View style={styles.board}>
      <Item label="A1 dashed foot, one view's border">
        <View
          style={[styles.sample, styles.dashedFoot]}
          testID="probe-dash-border"
        />
      </Item>
      <Item label="A2 dashed foot, as pieces">
        <DashedFootAsPieces />
      </Item>
      <Item label="A3 dashed side, one view's border">
        <View
          style={[styles.tall, styles.dashedSide]}
          testID="probe-dash-side-border"
        />
      </Item>
      <Item label="A4 dashed side, as pieces">
        <DashedSideAsPieces />
      </Item>
      <Item label="B1 L-turn, one view's two borders and one radius">
        <View
          style={[styles.sample, styles.turnOneView]}
          testID="probe-turn-border"
        />
      </Item>
      <Item label="B2 L-turn, a side, a foot and a quarter ring">
        <TurnAsPieces />
      </Item>
      <Item label="B3 the composer's dashed turn, one view">
        <View
          style={[styles.sample, styles.dashedTurnOneView]}
          testID="probe-dashed-turn"
        />
      </Item>
      <Item label="C the presses: primary, secondary, off">
        <AppButton label="Send" onPress={noop} />
        <AppButton label="Another name" kind="secondary" onPress={noop} />
        <AppButton label="Send" isDisabled onPress={noop} />
      </Item>
      <Item label="D widths 1, 1.5 and 2">
        <View style={styles.widths}>
          <View style={[styles.widthSample, styles.hair]} />
          <View style={[styles.widthSample, styles.edge]} />
          <View style={[styles.widthSample, styles.line]} />
        </View>
      </Item>
      <Item label="E1 the sheet's shadow, as a box shadow">
        <View style={styles.shadowRoom}>
          <View style={styles.shadowed} testID="probe-box-shadow" />
        </View>
      </Item>
      <Item label="E2 a shadow as Android's elevation">
        <View style={styles.shadowRoom}>
          <View style={styles.elevated} testID="probe-elevation" />
        </View>
      </Item>
      <Item label="F the platform's underline and strike">
        <Text style={[text, styles.underline]}>Curious Otter</Text>
        <Text style={[text, styles.strike]}>Quiet Heron</Text>
      </Item>
    </View>
  );
}

function noop(): void {
  // A sample press does nothing.
}
