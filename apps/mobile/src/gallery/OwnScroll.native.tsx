/**
 * A list drawn on a board as if no scroll view were round it, on a phone: its
 * children read no scroll view's context, so a list among them scrolls on its
 * own and React Native does not report it as a list nested inside a plain
 * scroll view of the same direction (`VirtualizedList`'s check, in a dev build).
 */

import type { ReactNode } from "react";
import { ScrollView } from "react-native";

/** Props of `OwnScroll`. */
export interface OwnScrollProps {
  readonly children: ReactNode;
}

/** Its children, outside the scroll view round them. */
export function OwnScroll({ children }: OwnScrollProps) {
  return (
    <ScrollView.Context.Provider value={null}>
      {children}
    </ScrollView.Context.Provider>
  );
}
