/** Pressing and holding a message to react to it (`docs/specs/015-reactions.md`, rule 3). */

import { use, useMemo } from "react";
import type {
  AccessibilityActionEvent,
  GestureResponderEvent,
} from "react-native";
import type { MessageRow } from "../../lib/transcriptRows";
import { say } from "../../wording";
import { LifeContext } from "./lifeContext";

/** How long a message is held before the page opens: shorter than the platform's own, so that it opens before the finger gives up. */
const HOLD_MS = 350;

const ACTION = "react";

/** Whether a press came from a keyboard, which cannot hold. A browser hands over the key's own event, with none inside it. */
function isFromKeyboard(event: Partial<GestureResponderEvent>): boolean {
  return "key" in (event.nativeEvent ?? event);
}

/**
 * What whatever is held on a message takes: the hold itself, and the same for
 * a screen reader and for a keyboard. `null` for a line that is not
 * delivered, which has nothing to react to yet.
 */
export function useHoldToReact({ key, state }: MessageRow) {
  const { openMessage } = use(LifeContext);
  const isDelivered = state === null;
  return useMemo(() => {
    if (!isDelivered) {
      return null;
    }
    const open = () => {
      openMessage("react", key, null);
    };
    return {
      hold: {
        onLongPress: open,
        delayLongPress: HOLD_MS,
        accessibilityActions: [{ name: ACTION, label: say("react.open") }],
        onAccessibilityAction: ({ nativeEvent }: AccessibilityActionEvent) => {
          if (nativeEvent.actionName === ACTION) {
            open();
          }
        },
      },
      onKey: (event: GestureResponderEvent) => {
        if (isFromKeyboard(event)) {
          open();
        }
      },
    };
  }, [key, isDelivered, openMessage]);
}
