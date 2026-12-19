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
 * be sent. A dashed line and Send's dashed outline are drawn as pieces
 * (`LineSegment`, `LineTurn`): Android draws a dashed border with a turned
 * corner solid.
 *
 * The field is a text field in every state, so the keyboard stays open and
 * the draft can be changed and copied whatever the connection or the room
 * does. While it is empty its hint stands in it, in the hint's own role: the
 * field's label as a draft is set, or the smaller sentence that says why
 * nothing can be sent.
 *
 * Its height follows the text in the field (`composerHeight`), counted in
 * lines from a copy of that text set alike at the field's width and never
 * seen: a field's own content size does not shrink in the web build, where it
 * is the text area's scroll height. The draft and the hint each have their
 * copy, so neither is counted at the other's line. Send stays at the foot and
 * the turn stretches down to the line; the field and the line end beside Send
 * as it was last laid out, so a Send widened by a larger text covers nothing.
 * While the field scrolls, its foot under the text is covered with paper: a
 * browser's text area draws its text through its own padding as it scrolls,
 * where a phone's field clips it there. The page keeps the composer clear of
 * the bottom inset, so it knows nothing of insets.
 *
 * Owns: the heights of the draft and the hint, and Send's width, as last laid
 * out.
 */

import { MAX_TEXT_TRANSPORT_LENGTH } from "@proximity/shared/protocol";
import {
  useCallback,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from "react";
import {
  Pressable,
  Text,
  TextInput,
  View,
  type LayoutChangeEvent,
} from "react-native";
import { useHiddenScrollbar } from "../hooks/useHiddenScrollbar";
import {
  besideSend,
  composerHeight,
  drawnLineHeight,
} from "../lib/composerHeight";
import type { ComposerHint, ComposerLook, SendLook } from "../lib/composerLook";
import type { RoomPageActions } from "../lib/roomPage";
import { COMPOSER } from "../theme/parts/composer";
import { COMPOSER_TURN } from "../theme/parts/drawn";
import { typeStyle, type TypeStyle } from "../theme/theme";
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
import { VoiceGlyph } from "./VoiceGlyph";

/** Props of `Composer`. */
export interface ComposerProps {
  readonly composer: ComposerLook;
  readonly actions: RoomPageActions;
  /** What the reader has written and not sent. */
  readonly draft: string;
}

/** The role each hint is set in: the field's label as the draft is, a sentence that says why nothing can be sent in the smaller face (`.e-hint`, `.e-hint-why`). */
const HINT_ROLES: Readonly<Record<ComposerHint, "draft" | "hintWhy">> = {
  "chat.composer": "draft",
  "composer.noRoom": "hintWhy",
  "composer.stopped": "hintWhy",
};

/** A character no one sees, which takes no width. */
const NO_WIDTH = String.fromCodePoint(0x200b);

const useStyles = themedStyles((theme) => ({
  bar: { backgroundColor: theme.palette.paper, overflow: "hidden" },
  field: {
    position: "absolute",
    left: COMPOSER.fieldLeft,
    top: COMPOSER.fieldTop,
    bottom: 0,
    margin: 0,
    paddingLeft: COMPOSER.fieldPadLeft,
    paddingRight: 0,
    paddingBottom: COMPOSER.fieldPadBottom,
    textAlignVertical: "top",
    color: theme.palette.ink,
  },
  fieldFoot: {
    position: "absolute",
    left: COMPOSER.fieldLeft,
    bottom: 0,
    height: COMPOSER.fieldPadBottom,
    backgroundColor: theme.palette.paper,
  },
  turn: { position: "absolute", left: ROOM_LINE_LEFT, top: 0 },
  line: {
    position: "absolute",
    left: ROOM_LINE_LEFT + COMPOSER_TURN.width,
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
    paddingHorizontal: COMPOSER.sendPadX,
    alignItems: "center",
    justifyContent: "center",
    borderBottomLeftRadius: TURN.block,
  },
  ready: { backgroundColor: theme.palette.ink },
  record: { backgroundColor: theme.palette.ink },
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
    top: 0,
    opacity: 0,
  },
}));

/** What the copy of the draft holds: the draft, with a character no one sees after a last line break, which a field shows as a line of its own and a text does not. */
function copyOf(draft: string): string {
  return draft.endsWith("\n") ? draft + NO_WIDTH : draft;
}

/** The height a text's copy was last laid out at, and the handler that learns it. */
function useLaidOutHeight(): readonly [
  number,
  (event: LayoutChangeEvent) => void,
] {
  const [height, setHeight] = useState(0);
  const onLayout = useCallback((event: LayoutChangeEvent) => {
    setHeight(event.nativeEvent.layout.height);
  }, []);
  return [height, onLayout];
}

/** A copy of a text in the field, set as the field sets it at the field's width, laid out only to be measured. */
function Copy({
  right,
  setting,
  onLayout,
  children,
}: {
  readonly right: number;
  readonly setting: TypeStyle;
  readonly onLayout: (event: LayoutChangeEvent) => void;
  readonly children: ReactNode;
}) {
  const styles = useStyles();
  return (
    <View
      style={[styles.copy, { right }]}
      pointerEvents="none"
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {/* Never seen, so a plain text: it takes the field's break strategy on Android, where a text's own differs. */}
      <Text style={setting} textBreakStrategy="simple" onLayout={onLayout}>
        {children}
      </Text>
    </View>
  );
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

/** Send, in its look, or a microphone in its place that starts a recording: it can be pressed only when ready or to record. */
function SendKey({
  look,
  send,
  record,
  onLayout,
}: {
  readonly look: SendLook;
  readonly send: () => void;
  readonly record: () => void;
  readonly onLayout: (event: LayoutChangeEvent) => void;
}) {
  const styles = useStyles();
  const isRecord = look === "record";
  const isReady = look === "ready" || isRecord;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !isReady }}
      accessibilityLabel={say(isRecord ? "voice.record" : "chat.send")}
      disabled={!isReady}
      onPress={isRecord ? record : send}
      onLayout={onLayout}
      style={({ pressed }) => [
        styles.send,
        styles[look],
        pressed && styles.pressed,
      ]}
      testID={isRecord ? "record-button" : "send-button"}
    >
      {look === "off" ? <OffOutline /> : null}
      {isRecord ? (
        <VoiceGlyph kind="mic" color="paper" />
      ) : (
        <AppText
          role="keyPrimary"
          variant={look === "off" ? "caption" : "onInk"}
        >
          {say("chat.send")}
        </AppText>
      )}
    </Pressable>
  );
}

/** The composer. */
export function Composer({ composer, actions, draft }: ComposerProps) {
  const theme = useTheme();
  const styles = useStyles();
  const field = useRef<ComponentRef<typeof TextInput>>(null);
  useHiddenScrollbar(field);
  const [draftHeight, onDraftLayout] = useLaidOutHeight();
  const [hintHeight, onHintLayout] = useLaidOutHeight();
  const [sendWidth, setSendWidth] = useState<number>(COMPOSER.sendWidth);
  const onSendLayout = useCallback((event: LayoutChangeEvent) => {
    setSendWidth(event.nativeEvent.layout.width);
  }, []);
  const isEmpty = draft === "";
  const hint = say(composer.hint);
  const hintRole = TYPE[HINT_ROLES[composer.hint]];
  const role = isEmpty ? hintRole : TYPE.draft;
  const draftSetting = typeStyle(TYPE.draft, theme);
  const hintSetting = typeStyle(hintRole, theme);
  const { height, grow, padTop, isScrolling } = composerHeight({
    textHeight: isEmpty ? hintHeight : draftHeight,
    lineHeight: drawnLineHeight(role, theme),
  });
  const { fieldRight, lineRight } = besideSend(sendWidth);
  return (
    <View style={[styles.bar, { height }]} testID="composer-bar">
      <Copy right={fieldRight} setting={draftSetting} onLayout={onDraftLayout}>
        {copyOf(draft)}
      </Copy>
      <Copy right={fieldRight} setting={hintSetting} onLayout={onHintLayout}>
        {hint}
      </Copy>
      <TextInput
        ref={field}
        value={draft}
        onChangeText={actions.changeDraft}
        accessibilityLabel={say("chat.composer")}
        placeholder={hint}
        placeholderTextColor={theme.palette.grey}
        multiline
        submitBehavior="newline"
        maxLength={MAX_TEXT_TRANSPORT_LENGTH}
        autoCapitalize="sentences"
        autoCorrect
        style={[
          styles.field,
          isEmpty ? hintSetting : draftSetting,
          { right: fieldRight, paddingTop: padTop },
        ]}
        testID="composer"
      />
      {isScrolling ? (
        <View
          style={[styles.fieldFoot, { right: fieldRight }]}
          pointerEvents="none"
        />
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
        style={[
          styles.line,
          composer.line === "dotted" && styles.lineNoRoom,
          { right: lineRight },
        ]}
        pointerEvents="none"
      >
        <LineSegment
          kind={composer.line}
          direction="across"
          length="fill"
          testID="composer-line"
        />
      </View>
      <SendKey
        look={composer.send}
        send={actions.send}
        record={actions.recordVoice}
        onLayout={onSendLayout}
      />
    </View>
  );
}
