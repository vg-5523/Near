/**
 * The gallery's boards, each once, in the order its index lists them.
 *
 * A board is a page of one part, or of a few that go together, drawn with
 * made-up values in the theme the gallery's controls set. Each board's file is
 * filled by whoever builds its part; this list names every board there will
 * be, so it is not edited when one is filled.
 *
 * The gallery's words, here and on every board, are a developer's labels and
 * made-up text, not wording a user reads, so they are not in the app's wording
 * module.
 */

import type { ComponentType } from "react";
import { BeforeRoomBoard } from "./boards/BeforeRoomBoard";
import { ChangeBoard } from "./boards/ChangeBoard";
import { ComposerBoard } from "./boards/ComposerBoard";
import { IntroBoard } from "./boards/IntroBoard";
import { PartsBoard } from "./boards/PartsBoard";
import { PileBoard } from "./boards/PileBoard";
import { PollsKeyBoard } from "./boards/PollsKeyBoard";
import { ReadingOlderBoard } from "./boards/ReadingOlderBoard";
import { ShapeProbeBoard } from "./boards/ShapeProbeBoard";
import { SheetsBoard } from "./boards/SheetsBoard";
import { TopBarBoard } from "./boards/TopBarBoard";
import { TranscriptBoard } from "./boards/TranscriptBoard";
import { TypeBoard } from "./boards/TypeBoard";
import { VoiceBoard } from "./boards/VoiceBoard";

/** One board of the gallery. */
export interface GalleryBoard {
  /** The board's `board` address value. */
  readonly id: string;
  readonly title: string;
  readonly Board: ComponentType;
}

/** Every board of the gallery. */
export const GALLERY_BOARDS: readonly GalleryBoard[] = [
  { id: "type", title: "Type", Board: TypeBoard },
  { id: "shape-probe", title: "Shape probe", Board: ShapeProbeBoard },
  { id: "parts", title: "Drawn parts", Board: PartsBoard },
  { id: "top-bar", title: "Top bar", Board: TopBarBoard },
  { id: "transcript", title: "Conversation", Board: TranscriptBoard },
  { id: "composer", title: "Composer and strip", Board: ComposerBoard },
  { id: "voice", title: "Voice notes", Board: VoiceBoard },
  { id: "sheets", title: "Sheets", Board: SheetsBoard },
  { id: "polls-key", title: "Polls key", Board: PollsKeyBoard },
  { id: "before-room", title: "Pages with no room", Board: BeforeRoomBoard },
  { id: "reading-older", title: "Reading older", Board: ReadingOlderBoard },
  { id: "change", title: "A change of room", Board: ChangeBoard },
  { id: "pile", title: "The pile", Board: PileBoard },
  { id: "intro", title: "The first screen", Board: IntroBoard },
];
