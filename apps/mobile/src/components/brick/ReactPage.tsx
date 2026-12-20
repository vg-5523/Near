/**
 * The page a message is reacted to from (`docs/specs/015-reactions.md`, rule
 * 3): six emoji to press at once, and under them every other, by group or by
 * a search. Pressing one reacts and closes the page.
 */

import { memo, use, useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
  type ListRenderItemInfo,
} from "react-native";
import { useTheme } from "../../theme/ThemeProvider";
import {
  EMOJI_GROUPS,
  findEmoji,
  QUICK_EMOJI,
  rowsOf,
  type Emoji,
  type EmojiGroup,
} from "../../lib/emoji";
import { reactionOf } from "../../lib/reactions";
import type { MessageRow } from "../../lib/transcriptRows";
import { BRICK_PAGE, JOINT, REACT_PAGE } from "../../theme/parts/brick";
import { PAGE_GREATEST_WIDTH } from "../../theme/parts/page";
import { typeStyle } from "../../theme/theme";
import {
  BRICK_FIXED,
  BRICK_TYPE,
  BRICK_YOU,
  pressedOpacity,
} from "../../theme/tokens";
import { say } from "../../wording";
import { BrickText } from "./BrickText";
import { EmojiText } from "./EmojiText";
import { FullPage } from "./FullPage";
import { LifeContext } from "./lifeContext";
import { MessageQuote } from "./MessageQuote";

/** Props of `ReactPage`. */
export interface ReactPageProps {
  readonly row: MessageRow;
  readonly close: () => void;
  readonly bottomInset: number;
}

const styles = StyleSheet.create({
  quick: { flexDirection: "row", gap: JOINT },
  quickKey: {
    flex: 1,
    height: REACT_PAGE.quickHeight,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: BRICK_FIXED.quietKey,
  },
  yours: { backgroundColor: BRICK_YOU.face },
  search: {
    minHeight: REACT_PAGE.searchHeight,
    marginTop: JOINT,
    marginBottom: REACT_PAGE.searchGapBelow,
    paddingHorizontal: REACT_PAGE.searchPadX,
    paddingTop: REACT_PAGE.searchPadTop,
    paddingBottom: 0,
    outlineWidth: 0,
    color: BRICK_FIXED.white,
    backgroundColor: BRICK_FIXED.quietKey,
  },
  list: { flex: 1 },
  content: {
    paddingHorizontal: REACT_PAGE.side,
    paddingBottom: REACT_PAGE.contentPadBottom,
  },
  group: {
    paddingHorizontal: BRICK_PAGE.wideSide - REACT_PAGE.side,
    paddingTop: REACT_PAGE.groupPadTop,
    paddingBottom: REACT_PAGE.groupPadBottom,
  },
  row: { flexDirection: "row" },
  cell: {
    flex: 1,
    height: REACT_PAGE.cell,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: pressedOpacity },
});

/** One line of the list: a group's name, or a row of emoji. */
type Line =
  | { readonly kind: "group"; readonly group: EmojiGroup }
  | {
      readonly kind: "row";
      readonly key: string;
      readonly emojis: readonly Emoji[];
    };

function rowLines(emojis: readonly Emoji[], across: number): readonly Line[] {
  return rowsOf(emojis, across).map((row) => ({
    kind: "row",
    key: row[0]?.emoji ?? "",
    emojis: row,
  }));
}

/** The list for what is searched for; the whole list for nothing. */
function linesFor(
  found: readonly Emoji[] | null,
  across: number,
): readonly Line[] {
  return found === null
    ? EMOJI_GROUPS.flatMap(({ group, emojis }): readonly Line[] => [
        { kind: "group", group },
        ...rowLines(emojis, across),
      ])
    : rowLines(found, across);
}

function EmojiKey({
  emoji: { emoji, name },
  isYours,
  isQuick = false,
  press,
}: {
  readonly emoji: Emoji;
  readonly isYours: boolean;
  readonly isQuick?: boolean;
  readonly press: (emoji: string) => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      accessibilityState={{ selected: isYours }}
      onPress={() => {
        press(emoji);
      }}
      style={({ pressed }) => [
        isQuick ? styles.quickKey : styles.cell,
        isYours ? styles.yours : null,
        pressed ? styles.pressed : null,
      ]}
      testID={isQuick ? "quick-emoji" : "emoji"}
    >
      <EmojiText size={isQuick ? REACT_PAGE.quickSize : REACT_PAGE.cellSize}>
        {emoji}
      </EmojiText>
    </Pressable>
  );
}

const ListLine = memo(function ListLine({
  line,
  across,
  yours,
  press,
}: {
  readonly line: Line;
  readonly across: number;
  readonly yours: string | null;
  readonly press: (emoji: string) => void;
}) {
  if (line.kind === "group") {
    return (
      <View style={styles.group}>
        <BrickText role="sender" color={BRICK_FIXED.onInkSoft} isHeading>
          {say(`react.group.${line.group}`)}
        </BrickText>
      </View>
    );
  }
  return (
    <View style={styles.row}>
      {Array.from({ length: across }, (_, i) => {
        const emoji = line.emojis[i];
        return emoji === undefined ? (
          <View key={i} style={styles.cell} />
        ) : (
          <EmojiKey
            key={emoji.emoji}
            emoji={emoji}
            isYours={emoji.emoji === yours}
            press={press}
          />
        );
      })}
    </View>
  );
});

/** The page to react to `row` from. */
export function ReactPage({ row, close, bottomInset }: ReactPageProps) {
  const theme = useTheme();
  const {
    life: { reactions, you, react },
  } = use(LifeContext);
  const [search, setSearch] = useState("");
  const { width } = useWindowDimensions();
  const across = Math.floor(
    (Math.min(width, PAGE_GREATEST_WIDTH) - 2 * REACT_PAGE.side) /
      REACT_PAGE.cell,
  );
  const lines = useMemo(
    () => linesFor(findEmoji(search), across),
    [search, across],
  );
  const yours =
    you === null ? null : reactionOf(reactions.get(row.key) ?? [], you);
  const press = (emoji: string) => {
    react(row.key, emoji);
    close();
  };
  return (
    <FullPage
      title={say("react.title")}
      close={close}
      bottomInset={bottomInset}
    >
      <MessageQuote row={row} />
      <View style={styles.quick}>
        {QUICK_EMOJI.map((emoji) => (
          <EmojiKey
            key={emoji.emoji}
            emoji={emoji}
            isYours={emoji.emoji === yours}
            isQuick
            press={press}
          />
        ))}
      </View>
      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder={say("react.search")}
        placeholderTextColor={BRICK_FIXED.onInkSoft}
        accessibilityLabel={say("react.search")}
        autoCapitalize="none"
        autoCorrect={false}
        style={[typeStyle(BRICK_TYPE.draft, theme), styles.search]}
        testID="emoji-search"
      />
      <FlatList
        // A list scrolled down among the groups starts again at what is found.
        key={search === "" ? "all" : "found"}
        style={styles.list}
        contentContainerStyle={styles.content}
        data={lines}
        renderItem={({ item }: ListRenderItemInfo<Line>) => (
          <ListLine line={item} across={across} yours={yours} press={press} />
        )}
        keyExtractor={(line) => (line.kind === "group" ? line.group : line.key)}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <View style={styles.group}>
            <BrickText role="body" color={BRICK_FIXED.onInkSoft}>
              {say("react.none")}
            </BrickText>
          </View>
        }
        testID="emoji-list"
      />
    </FullPage>
  );
}
