/**
 * The first screen, before the location question: what the app does, the
 * promise, and Continue.
 *
 * It draws nothing. The page places it only while its part stands, and the
 * first screen has no form in the model yet.
 */

import type { ReactNode } from "react";
import type { RoomPageActions, RoomPageModel } from "../lib/roomPage";

/** Props of `IntroPage`. */
export interface IntroPageProps {
  readonly intro: NonNullable<RoomPageModel["intro"]>;
  readonly actions: RoomPageActions;
}

/** The first screen. */
export const IntroPage: (props: IntroPageProps) => ReactNode = () => null;
