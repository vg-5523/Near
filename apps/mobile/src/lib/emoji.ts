/**
 * Finding an emoji to react with: the whole list by group, and the list a
 * search finds (`docs/specs/015-reactions.md`, rule 3).
 */

import { EMOJI_LIST } from "./emojiList";

/** A group of emoji, as the page heads it. */
export type EmojiGroup = keyof typeof EMOJI_LIST;

/** One emoji with its English name, which a screen reader says. */
export interface Emoji {
  readonly emoji: string;
  readonly name: string;
}

/** The six a message is most often reacted to with, offered first. */
export const QUICK_EMOJI: readonly Emoji[] = [
  { emoji: "👍", name: "thumbs up" },
  { emoji: "❤️", name: "red heart" },
  { emoji: "😂", name: "face with tears of joy" },
  { emoji: "😮", name: "face with open mouth" },
  { emoji: "😢", name: "crying face" },
  { emoji: "🔥", name: "fire" },
];

interface Entry extends Emoji {
  readonly nameWords: readonly string[];
  readonly moreWords: readonly string[];
}

function entryOf(line: string): Entry {
  const [head = "", more = ""] = line.split("|");
  const at = head.indexOf(" ");
  const name = head.slice(at + 1);
  return {
    emoji: head.slice(0, at),
    name,
    nameWords: wordsOf(name),
    moreWords: more.split(" "),
  };
}

function wordsOf(text: string): readonly string[] {
  return text
    .toLowerCase()
    .split(/[\s:,.()“”’'&-]+/u)
    .filter((word) => word !== "");
}

/** Every emoji by group, in the list's order. */
export const EMOJI_GROUPS: readonly {
  readonly group: EmojiGroup;
  readonly emojis: readonly Emoji[];
}[] = (Object.keys(EMOJI_LIST) as EmojiGroup[]).map((group) => ({
  group,
  emojis: EMOJI_LIST[group].map(entryOf),
}));

const ENTRIES = EMOJI_GROUPS.flatMap(
  ({ emojis }) => emojis as readonly Entry[],
);

/** Whether every word asked for begins a word of `words`. */
function hasAll(words: readonly string[], asked: readonly string[]): boolean {
  return asked.every((start) => words.some((word) => word.startsWith(start)));
}

/** Whether `text` was typed on an emoji keyboard: it begins with a character of the blocks emoji are drawn from. */
function isTypedEmoji(text: string): boolean {
  const first = text.codePointAt(0) ?? 0;
  return first >= 0x1f000 || (first >= 0x2190 && first <= 0x2bff);
}

/**
 * What a search finds: those whose name has every word asked for, then those
 * any of whose words do. An emoji typed on the phone's own keyboard is
 * offered as it is, in a skin tone or newer than the list. `null` when
 * nothing is asked for.
 */
export function findEmoji(search: string): readonly Emoji[] | null {
  const asked = wordsOf(search);
  if (asked.length === 0) {
    return null;
  }
  const typed = search.trim();
  if (isTypedEmoji(typed)) {
    const known = ENTRIES.find(({ emoji }) => emoji === typed);
    return [known ?? { emoji: typed, name: typed }];
  }
  const byName = ENTRIES.filter(({ nameWords }) => hasAll(nameWords, asked));
  const named = new Set(byName);
  return [
    ...byName,
    ...ENTRIES.filter(
      (entry) =>
        !named.has(entry) &&
        hasAll([...entry.nameWords, ...entry.moreWords], asked),
    ),
  ];
}

/** The emoji set out in rows of `across`. */
export function rowsOf(
  emojis: readonly Emoji[],
  across: number,
): readonly (readonly Emoji[])[] {
  return Array.from({ length: Math.ceil(emojis.length / across) }, (_, i) =>
    emojis.slice(i * across, (i + 1) * across),
  );
}

/** The English name of an emoji, for a screen reader; the emoji itself when the list has none. */
export function emojiName(emoji: string): string {
  return ENTRIES.find((entry) => entry.emoji === emoji)?.name ?? emoji;
}
