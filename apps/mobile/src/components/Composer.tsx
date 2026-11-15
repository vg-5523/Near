/**
 * The composer: the room's line coming down from the conversation and turning
 * into the line the reader writes on, the field over that line with the draft
 * or its hint, and Send at the right.
 *
 * Its look is the model's (`ComposerLook`). The line is the room's, dashed
 * while nothing can be sent, or with no room the reader's own dotted thread,
 * which does not turn and starts at the gutter's edge. Send is filled in ink
 * when a press does something, and only then can be pressed; filled grey when
 * there is nothing to send; outlined dashed with a grey word when nothing can
 * be sent. A hint other than the field's label says why nothing can be
 * written: the field is then off, a box that holds the draft or that sentence
 * and takes no typing. A dashed line and Send's dashed outline are drawn as
 * pieces (`LineSegment`, `LineTurn`): Android draws a dashed border with a
 * turned corner solid.
 *
 * Its height follows the draft: one line of draft stands at
 * `COMPOSER.height`; a longer one grows the field upward a line at a time,
 * with `COMPOSER.wrappedExtra` more above it once it wraps, up to
 * `COMPOSER.draftLinesShown` lines, after which the field scrolls inside
 * itself; Send stays at the foot and the turn stretches down to the line.
 * While it scrolls, the field's foot under the draft is covered with paper:
 * a browser's text area draws its text through its own padding as it
 * scrolls, where a phone's field clips it there. The lines are counted from a copy of the draft, set alike at the field's width
 * and never seen: a field's own content size does not shrink in the web
 * build, where it is read from the text area's scroll height. The page keeps
 * the composer clear of the bottom inset, so it knows nothing of insets.
 *
 * Owns: the height of the draft as last laid out.
 */

import { MAX_TEXT_TRANSPORT_LENGTH } from "@proximity/shared/protocol";
import { useCallback, useState } from "react";
import {
  Pressable,
  Text,
  TextInput,
  View,
  type LayoutChangeEvent,
} from "react-native";
import type { ComposerLook, SendLook } from "../lib/composerLook";
import type { RoomPageActions } from "../lib/roomPage";
import { COMPOSER } from "../theme/parts/composer";
import { COMPOSER_TURN } from "../theme/parts/drawn";
import { typeStyle } from "../theme/theme";
import { themedStyles } from "../theme/themedStyles";
import { useTheme } from "../theme/ThemeProvider";
import {
  PAGE,
  PRESS_MIN,
  ROOM_LINE_LEFT,
  STROKE,
  TURN,
  TYPE,
  pressedOpacity,
} from "../theme/tokens";
import { say } from "../wording";
import { AppText } from "./AppText";
import { LineSegment, LineTurn } from "./LineSegment";

/** Props of `Composer`. */
export interface ComposerProps {
  readonly composer: ComposerLook;
  readonly actions: RoomPageActions;
  /** What the reader has written and not sent. */
  readonly draft: string;
}

const useStyles = themedStyles((theme) => ({
  bar: { backgroundColor: theme.palette.paper, overflow: "hidden" },
  field: {
    position: "absolute",
    left: COMPOSER.fieldLeft,
    right: COMPOSER.fieldRight,
    top: COMPOSER.fieldTop,
    bottom: 0,
    margin: 0,
    paddingLeft: COMPOSER.fieldPadLeft,
    paddingRight: 0,
    paddingTop: COMPOSER.fieldPadTop,
    paddingBottom: COMPOSER.fieldPadBottom,
    textAlignVertical: "top",
    color: theme.palette.ink,
  },
  fieldWrapped: { paddingTop: COMPOSER.fieldPadTop + COMPOSER.wrappedExtra },
  fieldOff: {
    position: "absolute",
    left: COMPOSER.fieldLeft,
    right: COMPOSER.fieldRight,
    top: COMPOSER.fieldTop,
    bottom: 0,
    paddingLeft: COMPOSER.fieldPadLeft,
    paddingBottom: COMPOSER.fieldPadBottom,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  fieldFoot: {
    position: "absolute",
    left: COMPOSER.fieldLeft,
    right: COMPOSER.fieldRight,
    bottom: 0,
    height: COMPOSER.fieldPadBottom,
    backgroundColor: theme.palette.paper,
  },
  turn: { position: "absolute", left: ROOM_LINE_LEFT, top: 0 },
  line: {
    position: "absolute",
    left: ROOM_LINE_LEFT + COMPOSER_TURN.width,
    right: COMPOSER.lineRight,
    bottom: COMPOSER.lineBottom,
    height: STROKE.line,
  },
  lineNoRoom: { left: PAGE.gutter },
  send: {
    position: "absolute",
    right: PAGE.rowRight,
    bottom: COMPOSER.sendBottom,
    minWidth: COMPOSER.sendWidth,
    height: PRESS_MIN,
    alignItems: "center",
    justifyContent: "center",
    borderBottomLeftRadius: TURN.block,
  },
  ready: { backgroundColor: theme.palette.ink },
  quiet: { backgroundColor: theme.palette.grey },
  off: {},
  pressed: { opacity: pressedOpacity },
  offSide: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
    width: STROKE.line,
  },
  copy: {
    position: "absolute",
    left: COMPOSER.fieldLeft + COMPOSER.fieldPadLeft,
    right: COMPOSER.fieldRight,
    top: 0,
    opacity: 0,
  },
}));

/** How many lines a draft laid out `height` high takes at `lineHeight` a line: at least one. */
function linesOf(height: number, lineHeight: number): number {
  return Math.max(1, Math.round(height / lineHeight));
}

/**
 * How far the composer grows past `COMPOSER.height` for `shown` lines of
 * draft at `lineHeight` a line: the lines past the draft role's one line,
 * and `COMPOSER.wrappedExtra` once the draft wraps. A text scale above 1
 * grows it at one line too, so a line set larger is not cut.
 */
function growFor(shown: number, lineHeight: number): number {
  return (
    shown * lineHeight -
    TYPE.draft.line +
    (shown > 1 ? COMPOSER.wrappedExtra : 0)
  );
}

/** A character no one sees, which takes no width. */
const NO_WIDTH = String.fromCodePoint(0x200b);

/** What the copy of the draft holds: the draft, with a character no one sees after a last line break, which a field shows as a line of its own and a text does not. */
function copyOf(draft: string): string {
  return draft.endsWith("\n") ? draft + NO_WIDTH : draft;
}

/** Send's outline while nothing can be sent: the faint dashed line, round the box with its one turned corner, in pieces. */
function OffOutline() {
  const styles = useStyles();
  return (
    <>
      <LineTurn kind="formerDashed" width="fill" height="fill" />
      <LineSegment kind="formerDashed" direction="across" length="fill" />
      <View style={styles.offSide}>
        <LineSegment kind="formerDashed" direction="upright" length="fill" />
      </View>
    </>
  );
}

/** Send, in its look: it can be pressed only when ready. */
function SendKey({
  look,
  send,
}: {
  readonly look: SendLook;
  readonly send: () => void;
}) {
  const styles = useStyles();
  const isReady = look === "ready";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !isReady }}
      disabled={!isReady}
      onPress={send}
      style={({ pressed }) => [
        styles.send,
        styles[look],
        pressed && styles.pressed,
      ]}
      testID="send-button"
    >
      {look === "off" ? <OffOutline /> : null}
      <AppText role="keyPrimary" variant={look === "off" ? "caption" : "onInk"}>
        {say("chat.send")}
      </AppText>
    </Pressable>
  );
}

/** The field while it is off: the draft, or else the sentence that says why nothing can be written. */
function FieldOff({
  hint,
  draft,
}: {
  readonly hint: ComposerLook["hint"];
  readonly draft: string;
}) {
  const styles = useStyles();
  return (
    <View style={styles.fieldOff} testID="composer">
      {draft === "" ? (
        <AppText role="hintWhy" variant="caption">
          {say(hint)}
        </AppText>
      ) : (
        <AppText role="draft">{draft}</AppText>
      )}
    </View>
  );
}

/** The composer. */
export function Composer({ composer, actions, draft }: ComposerProps) {
  const theme = useTheme();
  const styles = useStyles();
  const [copyHeight, setCopyHeight] = useState(0);
  const onCopyLayout = useCallback((event: LayoutChangeEvent) => {
    setCopyHeight(event.nativeEvent.layout.height);
  }, []);
  const setting = typeStyle(TYPE.draft, theme);
  const lines = draft === "" ? 1 : linesOf(copyHeight, setting.lineHeight);
  const shown = Math.min(lines, COMPOSER.draftLinesShown);
  const grow = growFor(shown, setting.lineHeight);
  const isFieldOn = composer.hint === "chat.composer";
  return (
    <View
      style={[styles.bar, { height: COMPOSER.height + grow }]}
      testID="composer-bar"
    >
      <View
        style={styles.copy}
        pointerEvents="none"
        aria-hidden
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {/* Never seen: it is laid out only to count the draft's lines, so it is a plain text set as the field is. */}
        <Text
          style={setting}
          textBreakStrategy="simple"
          onLayout={onCopyLayout}
        >
          {copyOf(draft)}
        </Text>
      </View>
      {isFieldOn ? (
        <TextInput
          value={draft}
          onChangeText={actions.changeDraft}
          accessibilityLabel={say("chat.composer")}
          placeholder={say("chat.composer")}
          placeholderTextColor={theme.palette.grey}
          multiline
          submitBehavior="newline"
          maxLength={MAX_TEXT_TRANSPORT_LENGTH}
          autoCapitalize="sentences"
          autoCorrect
          style={[styles.field, setting, shown > 1 && styles.fieldWrapped]}
          testID="composer"
        />
      ) : (
        <FieldOff hint={composer.hint} draft={draft} />
      )}
      {isFieldOn && lines > shown ? (
        <View style={styles.fieldFoot} pointerEvents="none" />
      ) : null}
      {composer.line === "dotted" ? null : (
        <View style={styles.turn} pointerEvents="none">
          <LineTurn
            kind={composer.line}
            width={COMPOSER_TURN.width}
            height={COMPOSER_TURN.height + grow}
            testID="composer-turn"
          />
        </View>
      )}
      <View
        style={[styles.line, composer.line === "dotted" && styles.lineNoRoom]}
        pointerEvents="none"
      >
        <LineSegment
          kind={composer.line}
          direction="across"
          length="fill"
          testID="composer-line"
        />
      </View>
      <SendKey look={composer.send} send={actions.send} />
    </View>
  );
}
