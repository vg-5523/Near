/**
 * An emoji, as the phone draws it: the one thing on the page that is not in
 * the page's own faces (`docs/specs/015-reactions.md`, rule 5).
 */

import { Text } from "react-native";

/** Props of `EmojiText`. */
export interface EmojiTextProps {
  readonly children: string;
  readonly size: number;
  /** Whether it grows with the phone's text size; one in a grid keeps to its cell. */
  readonly isScaled?: boolean;
}

/** One emoji, unnamed: what it stands in names it. */
export function EmojiText({
  children,
  size,
  isScaled = false,
}: EmojiTextProps) {
  return (
    <Text
      allowFontScaling={isScaled}
      selectable={false}
      aria-hidden
      style={{ fontSize: size, lineHeight: Math.ceil(size * 1.3) }}
    >
      {children}
    </Text>
  );
}
