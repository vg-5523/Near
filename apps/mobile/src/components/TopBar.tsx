/**
 * The room page's top bar: the room's age in words and its gauge, the name
 * key, the members key, and a third key placed in its row.
 *
 * Drawn as a placeholder of the bar's height under the inset at the theme's
 * text scale, by `barShedding`, with the third key inside it.
 */

import type { ReactElement } from "react";
import { barShedding } from "../lib/barShedding";
import type { RoomPageActions, TopBarPart } from "../lib/roomPage";
import { useTheme } from "../theme/ThemeProvider";
import { Placeholder } from "./Placeholder";

/** Props of `TopBar`. */
export interface TopBarProps {
  readonly bar: TopBarPart;
  readonly actions: RoomPageActions;
  /** A third key in the keys' row, after the members key; `null` for none. */
  readonly thirdKey: ReactElement | null;
}

/** The top bar. */
export function TopBar({ thirdKey }: TopBarProps) {
  const theme = useTheme();
  return (
    <Placeholder
      name="TopBar"
      size={{ height: barShedding(theme.fontScale).height }}
    >
      {thirdKey}
    </Placeholder>
  );
}
