/**
 * The bar a message is written in: the reader's own tile inside the box, the
 * words beside it, and the keys for polls and for a voice note, which give
 * their place to Send once there is something to send.
 *
 * The box is as high as a hidden copy of its words, up to `DRAFT_LINES`, and
 * the field lies over the copy; past that the field scrolls. In the dark the
 * box is dark too, with the reader's yellow round it. With no room the
 * box is hollow and says why nothing can be sent; what was written stays.
 */

import { MAX_TEXT_TRANSPORT_LENGTH } from "@proximity/shared/protocol";
import { useRef, useState, type ComponentRef } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useHiddenScrollbar } from "../../hooks/useHiddenScrollbar";
import type { ComposerLook } from "../../lib/composerLook";
import type { RoomPageActions } from "../../lib/roomPage";
import { DRAFT_LINES, TILE, MESSAGE_BOX } from "../../theme/parts/brick";
import { typeStyle } from "../../theme/theme";
import { useTheme } from "../../theme/ThemeProvider";
import { BRICK_FIXED, BRICK_TYPE, BRICK_YOU } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickKey } from "./BrickKey";
import { BrickText } from "./BrickText";
import { Move } from "./Move";
import { PersonTile } from "./PersonTile";
import { useGround } from "./useGround";

/** Props of `MessageBox`. */
export interface MessageBoxProps {
  readonly composer: ComposerLook;
  readonly actions: RoomPageActions;
  /** What the reader has written and not sent. */
  readonly draft: string;
  /** The reader in their room; `null` with no room. */
  readonly reader: { readonly name: string; readonly figure: number } | null;
}

/** A character no one sees, which takes no width. */
const NO_WIDTH = String.fromCodePoint(0x200b);

const PAD = { x: 12, top: 15, bottom: 14 } as const;

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: MESSAGE_BOX.barGap,
    paddingHorizontal: MESSAGE_BOX.barPadX,
    paddingTop: MESSAGE_BOX.barPadTop,
    paddingBottom: MESSAGE_BOX.barPadBottom,
  },
  box: { flex: 1, flexDirection: "row", minHeight: TILE.box },
  edge: { ...StyleSheet.absoluteFill, borderWidth: MESSAGE_BOX.edgeBorder },
  focused: {
    borderColor: BRICK_YOU.face,
    borderWidth: MESSAGE_BOX.focusedBorder,
  },
  reader: { backgroundColor: BRICK_YOU.deep },
  words: { flex: 1 },
  copy: {
    opacity: 0,
    paddingHorizontal: PAD.x,
    paddingTop: PAD.top,
    paddingBottom: PAD.bottom,
  },
  field: {
    ...StyleSheet.absoluteFill,
    margin: 0,
    paddingHorizontal: PAD.x,
    paddingTop: PAD.top,
    paddingBottom: PAD.bottom,
    textAlignVertical: "top",
    outlineWidth: 0,
  },
  hint: {
    ...StyleSheet.absoluteFill,
    justifyContent: "center",
    paddingHorizontal: PAD.x,
  },
});

/** What the copy holds: the draft, with a character no one sees after a last line break, which a field shows as a line of its own and a text does not. */
function copyOf(draft: string): string {
  return draft.endsWith("\n") ? draft + NO_WIDTH : draft;
}

/** The words being written, or the hint: the field over its hidden copy. */
function Words({
  hint,
  isOff,
  draft,
  changeDraft,
  setIsFocused,
}: {
  readonly hint: string;
  /** Whether nothing can be sent, so the hint says why and takes the lines it needs. */
  readonly isOff: boolean;
  readonly draft: string;
  readonly changeDraft: (draft: string) => void;
  readonly setIsFocused: (isFocused: boolean) => void;
}) {
  const theme = useTheme();
  const { words, hint: hintColour } = useGround().field;
  const field = useRef<ComponentRef<typeof TextInput>>(null);
  useHiddenScrollbar(field);
  const setting = typeStyle(BRICK_TYPE.draft, theme);
  const isEmpty = draft === "";
  return (
    <View style={styles.words}>
      {/* Never seen: it gives the box its height. It takes the field's break strategy on Android, where a text's own differs. */}
      <Text
        style={[setting, styles.copy]}
        numberOfLines={isEmpty && !isOff ? 1 : DRAFT_LINES}
        textBreakStrategy="simple"
        aria-hidden
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {isEmpty ? hint : copyOf(draft)}
      </Text>
      {isEmpty ? (
        <View style={styles.hint} pointerEvents="none" aria-hidden>
          <BrickText
            role={isOff ? "message" : "draft"}
            color={isOff ? BRICK_FIXED.onInkSoft : hintColour}
            lines={isOff ? undefined : 1}
          >
            {hint}
          </BrickText>
        </View>
      ) : null}
      <TextInput
        ref={field}
        value={draft}
        onChangeText={changeDraft}
        onFocus={() => {
          setIsFocused(true);
        }}
        onBlur={() => {
          setIsFocused(false);
        }}
        accessibilityLabel={hint}
        multiline
        submitBehavior="newline"
        maxLength={MAX_TEXT_TRANSPORT_LENGTH}
        autoCapitalize="sentences"
        autoCorrect
        style={[
          setting,
          styles.field,
          { color: isOff ? BRICK_FIXED.white : words },
        ]}
        testID="composer"
      />
    </View>
  );
}

/** The bar a message is written in. */
export function MessageBox({
  composer,
  actions,
  draft,
  reader,
}: MessageBoxProps) {
  const [isFocused, setIsFocused] = useState(false);
  const { bar, field } = useGround();
  const isOff = composer.hint !== "chat.composer" || reader === null;
  const isEmpty = draft === "";
  const [figureAtFirst] = useState(reader?.figure);
  return (
    <View style={[styles.bar, { backgroundColor: bar }]} testID="composer-bar">
      <View
        style={[styles.box, isOff ? null : { backgroundColor: field.fill }]}
      >
        {reader === null ? null : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={say("name.open", { nickname: reader.name })}
            onPress={() => {
              actions.openSheet("name");
            }}
            style={styles.reader}
            testID="name-key"
          >
            <PersonTile
              key={reader.figure}
              figure={reader.figure}
              isReader
              size={TILE.box}
              buildAfterMs={reader.figure === figureAtFirst ? null : 0}
            />
          </Pressable>
        )}
        <Words
          hint={
            isOff
              ? say(composer.hint)
              : say("composer.as", { nickname: reader.name })
          }
          isOff={isOff}
          draft={draft}
          changeDraft={actions.changeDraft}
          setIsFocused={setIsFocused}
        />
        {isOff || isFocused || field.edge !== null ? (
          <View
            style={[
              styles.edge,
              isFocused
                ? styles.focused
                : {
                    borderColor:
                      isOff || field.edge === null
                        ? BRICK_FIXED.onInkLine
                        : field.edge,
                  },
            ]}
            pointerEvents="none"
          />
        ) : null}
      </View>
      {isEmpty || composer.send === "off" ? null : (
        <Move way="pop">
          <BrickKey
            look="go"
            word={say("chat.send")}
            isDisabled={composer.send !== "ready"}
            onPress={actions.send}
            testID="send-button"
          />
        </Move>
      )}
      {isEmpty && reader !== null ? (
        <Move way="pop">
          <BrickKey
            look="quiet"
            sign="polls"
            label={say("polls.key")}
            onPress={() => {
              actions.openSheet("polls");
            }}
            testID="polls-key"
          />
        </Move>
      ) : null}
      {composer.send === "record" ? (
        <Move way="pop">
          <BrickKey
            look="quiet"
            sign="mic"
            label={say("voice.record")}
            onPress={actions.recordVoice}
            testID="record-button"
          />
        </Move>
      ) : null}
    </View>
  );
}
