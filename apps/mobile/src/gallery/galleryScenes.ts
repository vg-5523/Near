/**
 * The gallery's scenes: each fixture of `scenes.ts` checked as it loads, and
 * what the room page is made from for it, in the gallery's two ways of
 * drawing a scene.
 *
 * A fixture is refused when its room state or a delivered message in its log
 * fails the protocol's own schema, or when its frame is none of the gallery's
 * frames: a refused scene does not open, and the gallery names it with the
 * reason. So a fixture can never hand the page what the server could not
 * send.
 *
 * Held, a scene is drawn from what the app holds today, through the page's
 * own model. As the mockup has it, the fixture's figure numbers and room
 * name, which the app does not hold, take the places the model gives them.
 * The model takes no such inputs yet, so `asTheMockupHasIt` writes them into
 * a model already made: a stand-in, until the server sends a member's number
 * and a room's name and the model takes them as inputs.
 *
 * What the fixtures do not carry, the gallery supplies, the same for every
 * scene: the phone heard everything (no stretch not heard); the cuss filter
 * is on, as for a reader who never changed it; the room's polls are not yet
 * told; this platform cannot open the phone's settings, since nothing stands
 * behind that key yet.
 *
 * For the gallery and its tests only: never import this from the app's own
 * screens.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import {
  messageDelivered,
  roomStateSchema,
  type RoomState,
} from "@proximity/shared/protocol";
import type { WordHider } from "../lib/cussFilter";
import {
  afterStoredRead,
  ruleFor,
  UNREAD_CHOICE,
} from "../lib/cussFilterChoice";
import type { Listening } from "../lib/listening";
import { memberChips } from "../lib/memberList";
import type { LogEntry } from "../lib/messageLog";
import type {
  OpenSheet,
  PageInsets,
  RoomPageInputs,
  RoomPageModel,
} from "../lib/roomPage";
import type { TranscriptRow } from "../lib/transcriptRows";
import { GALLERY_FRAMES } from "../theme/parts/gallery";
import type { GalleryFrameName } from "./galleryControls";
import type { SceneFixture } from "./scenes";

/** A scene that passed its checks, with the gallery frame its fixture's screen is. */
export interface GalleryScene {
  readonly fixture: SceneFixture;
  readonly frameName: GalleryFrameName;
}

/** A scene that was refused, and why. */
export interface RefusedScene {
  readonly name: string;
  readonly reason: string;
}

/** The scenes as loaded: those that open, and those refused. */
export interface LoadedScenes {
  readonly scenes: readonly GalleryScene[];
  readonly refused: readonly RefusedScene[];
}

/** What the gallery holds of a scene while it is open, over the fixture's own: the sheet open and the draft. */
export interface SceneHeld {
  readonly open: OpenSheet | null;
  readonly draft: string;
  /** The rule a text is drawn with. */
  readonly hide: WordHider;
}

/** The cuss filter's choice in every scene: read, with nothing stored, so on. */
const SCENE_FILTER = afterStoredRead(UNREAD_CHOICE, null);

const FRAME_NAMES = Object.keys(GALLERY_FRAMES).filter(
  (name): name is GalleryFrameName => Object.hasOwn(GALLERY_FRAMES, name),
);

/** The gallery frame whose size is `fixture`'s screen; `null` when none is. */
function frameNameOf(fixture: SceneFixture): GalleryFrameName | null {
  const { width, height } = fixture.frame;
  return (
    FRAME_NAMES.find(
      (name) =>
        GALLERY_FRAMES[name].width === width &&
        GALLERY_FRAMES[name].height === height,
    ) ?? null
  );
}

/** Where and how a value failed its schema, in a developer's words. */
function schemaFailure(
  what: string,
  issues: readonly {
    readonly path: readonly PropertyKey[];
    readonly message: string;
  }[],
): string {
  const first = issues[0];
  const where =
    first === undefined || first.path.length === 0
      ? ""
      : ` at ${first.path.map(String).join(".")}`;
  return `${what} fails the protocol's schema${where}: ${first?.message ?? "no reason given"}`;
}

/** Why `fixture`'s data is refused; `null` when its room state and every delivered message pass the protocol's schema. */
function schemaRefusalOf(fixture: SceneFixture): string | null {
  if (fixture.roomState !== null) {
    const parsed = roomStateSchema.safeParse(fixture.roomState);
    if (!parsed.success) {
      return schemaFailure("The room state", parsed.error.issues);
    }
  }
  for (const entry of fixture.log.entries) {
    if (entry.kind === "delivered") {
      const parsed = messageDelivered.payload.safeParse(entry.message);
      if (!parsed.success) {
        return schemaFailure(
          `The delivered message ${entry.message.id}`,
          parsed.error.issues,
        );
      }
    }
  }
  return null;
}

/**
 * The scenes of `fixtures`, each checked: one whose name an earlier scene
 * has, whose room state or delivered message fails the protocol's schema, or
 * whose frame is none of the gallery's, is refused with its reason.
 */
export function loadScenes(fixtures: readonly SceneFixture[]): LoadedScenes {
  const scenes: GalleryScene[] = [];
  const refused: RefusedScene[] = [];
  const names = new Set<string>();
  for (const fixture of fixtures) {
    const isNameTaken = names.has(fixture.name);
    names.add(fixture.name);
    const frameName = frameNameOf(fixture);
    const schemaRefusal = schemaRefusalOf(fixture);
    if (isNameTaken) {
      refused.push({
        name: fixture.name,
        reason: "An earlier scene has this name",
      });
    } else if (schemaRefusal !== null) {
      refused.push({ name: fixture.name, reason: schemaRefusal });
    } else if (frameName === null) {
      refused.push({
        name: fixture.name,
        reason: `The frame ${String(fixture.frame.width)} x ${String(fixture.frame.height)} is none of the gallery's frames`,
      });
    } else {
      scenes.push({ fixture, frameName });
    }
  }
  return { scenes, refused };
}

/** What the phone knows of when it was not listening, in every scene: it heard everything since its first welcome. */
function sceneListening(fixture: SceneFixture): Listening {
  return {
    hasConnected: fixture.connection.lastWelcome !== null,
    stretches: [],
  };
}

/** The room page's inputs for `fixture`, with the sheet, the draft and the rule for text the gallery holds. */
export function sceneInputs(
  fixture: SceneFixture,
  held: SceneHeld,
): RoomPageInputs {
  return {
    connectionState: fixture.connection.state,
    roomState: fixture.roomState,
    reportStatus: fixture.report,
    entries: fixture.log.entries,
    seen: fixture.seenNicknames,
    hide: held.hide,
    listening: sceneListening(fixture),
    another: fixture.anotherName,
    filter: SCENE_FILTER,
    polls: null,
    draft: held.draft,
    nowMs: fixture.nowMs,
    open: held.open,
    lastKeyInView:
      fixture.list.kind === "older" ? fixture.list.lastKeyInView : null,
    canOpenSettings: false,
  };
}

/** The rule a scene's text is drawn with, `hider`'s, as the scene's filter choice gives it. */
export function sceneHide(hider: WordHider): WordHider {
  return ruleFor(SCENE_FILTER, hider);
}

/** What the gallery holds of `fixture` when it opens: the fixture's own sheet and draft. */
export function sceneStart(fixture: SceneFixture, hide: WordHider): SceneHeld {
  return { open: fixture.open, draft: fixture.draft, hide };
}

/** The page's insets in `fixture`'s frame. */
export function sceneInsets(fixture: SceneFixture): PageInsets {
  return { top: fixture.frame.topInset, bottom: fixture.frame.bottomInset };
}

/** The member key of each line's sender in `entries`, by the line's row key: a message's id, or the token of the reader's own line. */
function sendersByKey(
  entries: readonly LogEntry[],
  you: string,
): ReadonlyMap<string, string> {
  const senders = new Map<string, string>();
  for (const entry of entries) {
    switch (entry.kind) {
      case "delivered":
        senders.set(
          entry.message.id,
          entry.isOwn ? you : entry.message.memberKey,
        );
        break;
      case "pending":
      case "sent":
      case "notDelivered":
      case "refused":
        senders.set(entry.token, you);
        break;
      case "marker":
        break;
    }
  }
  return senders;
}

/** `rows` with each message's figure the mockup's number for its sender, where the mockup has one. */
function rowsWithNumbers(
  rows: readonly TranscriptRow[],
  senders: ReadonlyMap<string, string>,
  numberOf: (memberKey: string | undefined) => number | undefined,
): readonly TranscriptRow[] {
  return rows.map((row) =>
    row.kind === "message"
      ? { ...row, figure: numberOf(senders.get(row.key)) ?? row.figure }
      : row,
  );
}

/**
 * `model` as the mockup has it: the fixture's figure number in place of the
 * stand-in number on every figure whose member the fixture numbers, and the
 * room's name on the top bar. A stand-in: the model takes neither as an
 * input yet. A member the fixture does not number keeps the model's own.
 */
export function asTheMockupHasIt(
  model: RoomPageModel,
  fixture: SceneFixture,
): RoomPageModel {
  const numbers = fixture.apart.figureNumbers;
  const roomState: RoomState | null = fixture.roomState;
  const room = roomState?.room ?? null;
  if (numbers === null || roomState === null || room === null) {
    return model;
  }
  const you = roomState.you;
  const numberOf = (memberKey: string | undefined): number | undefined =>
    memberKey === undefined || !Object.hasOwn(numbers, memberKey)
      ? undefined
      : numbers[memberKey];
  const othersHere = memberChips(room, you).filter(
    (chip) => !chip.isReader && !chip.isAway,
  );
  const { bar, members, name, transcript } = model;
  return {
    ...model,
    bar:
      bar === null
        ? null
        : {
            ...bar,
            roomName: fixture.apart.roomName,
            nameKey: {
              ...bar.nameKey,
              figure: numberOf(you) ?? bar.nameKey.figure,
            },
            membersKey: {
              ...bar.membersKey,
              figures: bar.membersKey.figures.map(
                (figure, i) => numberOf(othersHere[i]?.memberKey) ?? figure,
              ),
            },
          },
    members:
      members === null
        ? null
        : {
            ...members,
            members: members.members.map((member) => ({
              ...member,
              figure: numberOf(member.memberKey) ?? member.figure,
            })),
          },
    name:
      name === null ? null : { ...name, figure: numberOf(you) ?? name.figure },
    transcript:
      transcript === null
        ? null
        : {
            ...transcript,
            rows: rowsWithNumbers(
              transcript.rows,
              sendersByKey(fixture.log.entries, you),
              numberOf,
            ),
          },
  };
}
