/**
 * One message of the conversation, drawn: a gutter with the reader's knot, a
 * figure column, and the body, as the mockup's `.e-msg` lays them out.
 *
 * A row that heads a run draws its sender's figure, their name and, when its
 * time shows, the time, with space above it. The reader's own run carries the
 * knot on the line and the reader's name underlined. A row in a dense room
 * has its figure on every row, the name set inline before the text, and no
 * time. Under the reader's own line not yet delivered stands its state square
 * and its sentence; a refused text is cut at three lines.
 *
 * It draws what the row says and decides nothing: the text arrives as the
 * reader is shown it, and the time as a time, set in the phone's own form at
 * draw time. A message's text can be selected. The underline under the
 * reader's name in its own box is a bar `TEXT_LINE` thick, since the platform
 * draws an underline of its own thickness and place; set inline in a dense
 * row it is the platform's.
 *
 * The row carries `message-row`; its name `sender`, its time `message-time`,
 * its text `message-text` and its status row `message-state`, as the mockup
 * marks `.e-msg`, `.e-sender`, `.e-time`, `.e-text` and `.e-status`.
 */

import { memo } from "react";
import { Text, View } from "react-native";
import type { MessageRow as MessageLine } from "../lib/transcriptRows";
import { KNOT_PLACE } from "../theme/parts/drawn";
import { MESSAGE_ROW } from "../theme/parts/transcript";
import { typeStyle } from "../theme/theme";
import { themedStyles } from "../theme/themedStyles";
import { PAGE, TEXT_LINE, TYPE } from "../theme/tokens";
import { say } from "../wording";
import { Figure } from "./Figure";
import { Knot } from "./Knot";
import { StateSquare } from "./StateSquare";

/** Props of `MessageRow`. */
export interface MessageRowProps {
  readonly row: MessageLine;
}

const useStyles = themedStyles((theme) => ({
  row: { flexDirection: "row", paddingRight: PAGE.textRight },
  head: { paddingTop: MESSAGE_ROW.headTop },
  dense: {
    paddingTop: MESSAGE_ROW.denseTop,
    paddingBottom: MESSAGE_ROW.denseBottom,
  },
  gutter: { width: PAGE.gutter },
  knot: {
    position: "absolute",
    left: KNOT_PLACE.readerLeft,
    top: MESSAGE_ROW.knotTop,
  },
  knotDense: {
    position: "absolute",
    left: KNOT_PLACE.readerLeft,
    top: MESSAGE_ROW.knotTopDense,
  },
  figureColumn: { width: PAGE.figureColumn },
  figureColumnDense: { width: PAGE.figureColumnDense },
  body: { flex: 1, minWidth: 0 },
  headLine: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: MESSAGE_ROW.headGap,
  },
  nameBox: { flexShrink: 1, minWidth: 0 },
  sender: { ...typeStyle(TYPE.sender, theme), color: theme.palette.ink },
  underline: {
    position: "absolute",
    left: 0,
    right: 0,
    // The name is drawn at the theme's text scale, whether the platform or
    // the theme applies it, and its baseline moves down with it.
    top: MESSAGE_ROW.nameBaseline * theme.fontScale + TEXT_LINE.underlineOffset,
    height: TEXT_LINE.underline,
    backgroundColor: theme.palette.ink,
  },
  time: {
    ...typeStyle(TYPE.time, theme),
    color: theme.palette.grey,
    flexShrink: 0,
  },
  text: {
    ...typeStyle(TYPE.message, theme),
    color: theme.palette.ink,
    paddingVertical: MESSAGE_ROW.textPad,
  },
  textDense: {
    ...typeStyle(TYPE.messageDense, theme),
    color: theme.palette.ink,
  },
  inlineName: typeStyle(TYPE.senderInline, theme),
  inlineOwn: { textDecorationLine: "underline" },
  status: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: MESSAGE_ROW.statusGap,
    paddingTop: MESSAGE_ROW.statusTop,
    paddingBottom: MESSAGE_ROW.statusBottom,
  },
  statusText: {
    ...typeStyle(TYPE.status, theme),
    color: theme.palette.grey,
    flexShrink: 1,
  },
  statusFailed: {
    ...typeStyle(TYPE.statusFailed, theme),
    color: theme.palette.ink,
    flexShrink: 1,
  },
}));

type Styles = ReturnType<typeof useStyles>;

/** The status row under the reader's own line not yet delivered; `null` for a delivered message. */
function Status({
  row,
  styles,
}: MessageRowProps & { readonly styles: Styles }) {
  if (row.state === null || row.stateSentence === null) {
    return null;
  }
  const isFailed = row.state === "notDelivered" || row.state === "refused";
  return (
    <View style={styles.status} testID="message-state">
      <StateSquare kind={row.state} />
      <Text style={isFailed ? styles.statusFailed : styles.statusText}>
        {say(row.stateSentence)}
      </Text>
    </View>
  );
}

/** The name and the time over a row that heads a run. */
function HeadLine({
  row,
  styles,
}: MessageRowProps & { readonly styles: Styles }) {
  return (
    <View style={styles.headLine}>
      <View style={styles.nameBox}>
        <Text style={styles.sender} numberOfLines={1} testID="sender">
          {row.name}
        </Text>
        {row.isOwn ? <View style={styles.underline} /> : null}
      </View>
      {row.isTimeShown && row.sentAtMs !== null ? (
        <Text style={styles.time} testID="message-time">
          {say("line.time", { atMs: row.sentAtMs })}
        </Text>
      ) : null}
    </View>
  );
}

function DenseRow({
  row,
  styles,
}: MessageRowProps & { readonly styles: Styles }) {
  return (
    <View style={[styles.row, styles.dense]} testID="message-row">
      <View style={styles.gutter}>
        {row.isOwn && row.isHead ? (
          <View style={styles.knotDense}>
            <Knot kind="reader" />
          </View>
        ) : null}
      </View>
      <View style={styles.figureColumnDense}>
        <Figure number={row.figure} size={20} />
      </View>
      <View style={styles.body}>
        <Text style={styles.textDense} selectable testID="message-text">
          <Text
            style={[styles.inlineName, row.isOwn ? styles.inlineOwn : null]}
            testID="sender"
          >
            {row.name}
          </Text>{" "}
          {row.text}
        </Text>
        <Status row={row} styles={styles} />
      </View>
    </View>
  );
}

function MessageRowView({ row }: MessageRowProps) {
  const styles = useStyles();
  if (row.isDense) {
    return <DenseRow row={row} styles={styles} />;
  }
  return (
    <View
      style={[styles.row, row.isHead ? styles.head : null]}
      testID="message-row"
    >
      <View style={styles.gutter}>
        {row.isOwn && row.isHead ? (
          <View style={styles.knot}>
            <Knot kind="reader" />
          </View>
        ) : null}
      </View>
      <View style={styles.figureColumn}>
        {row.isHead ? <Figure number={row.figure} size={23} /> : null}
      </View>
      <View style={styles.body}>
        {row.isHead ? <HeadLine row={row} styles={styles} /> : null}
        <Text
          style={styles.text}
          numberOfLines={
            row.state === "refused" ? MESSAGE_ROW.refusedLines : undefined
          }
          selectable
          testID="message-text"
        >
          {row.text}
        </Text>
        <Status row={row} styles={styles} />
      </View>
    </View>
  );
}

/** A message of the conversation, drawn again only when its row changes. */
export const MessageRow = memo(MessageRowView);
