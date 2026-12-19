/** The room page's grounds in the appearance in force: behind the conversation, its bars and the words on them. */

import { useTheme } from "../../theme/ThemeProvider";
import { BRICK_GROUNDS, type BrickGround } from "../../theme/tokens";

/** The grounds of the theme in force. */
export function useGround(): BrickGround {
  return BRICK_GROUNDS[useTheme().appearance];
}
