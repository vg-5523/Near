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
 * name, which the app does not hold, are handed to the model as the inputs
 * the server's values will be.
 *
 * What the fixtures do not carry, the gallery supplies, the same for every
 * scene: the phone heard everything since its first welcome but for the
 * drop it is in now, whose start is a stand-in (`droppedForMs`); the cuss
 * filter is on, as for a reader who never changed it; the room's polls are
 * not yet told; this platform cannot open the phone's settings, since
 * nothing stands behind that key yet. What changed is noted as the page
 * notes it, from the room before where the scene keeps one apart
 * (`sceneChange`).
 * Whether the phone's settings can be opened, which no fixture
 * says, is the platform's when a scene is held, so it draws the settings key
 * where the app would on the device the gallery runs on, and none in a
 * browser; as the mockup has it, it can, since the mockup draws a phone and
 * puts the key on its refused page.
 *
 * For the gallery and its tests only: never import this from the app's own
 * screens.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import {
  messageDelivered,
  roomStateOf,
  roomStateSchema,
  type RoomState,
  type ShoutState,
} from "@proximity/shared/protocol";
import type { WordHider } from "../lib/cussFilter";
import {
  afterStoredRead,
  ruleFor,
  UNREAD_CHOICE,
} from "../lib/cussFilterChoice";
import { NOT_YET_LISTENING, type Listening } from "../lib/listening";
import {
  lineKeysOf,
  NO_CHANGE,
  noteRoomState,
  type RoomChange,
} from "../lib/roomChange";
import { FIRST_HOLD, type ListHold } from "../lib/listPlace";
import { NO_SILENCE, NO_VOICE, type RoomPageActions } from "../lib/roomPage";
import type { OpenSheet, PageInsets, RoomPageInputs } from "../lib/roomPage";
import {
  OFFLINE_AFTER_MS,
  REPLY_WAIT_MS,
  type ConnectionState,
} from "../lib/socketClient";
import { GALLERY_FRAMES } from "../theme/parts/gallery";
import type { GalleryFrameName, SceneData } from "./galleryControls";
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

/**
 * What the gallery holds of a scene while it is open, over the fixture's
 * own: the sheet open and the draft, which the reader changes, and the rule
 * for text, the record of what was not heard and the record of what changed,
 * made once when the scene opens so the page keeps its rows while the rest
 * changes.
 */
export interface SceneHeld {
  readonly open: OpenSheet | null;
  readonly draft: string;
  /** The rule a text is drawn with. */
  readonly hide: WordHider;
  readonly listening: Listening;
  readonly change: RoomChange;
  /** Where the conversation's list stands: the fixture's place, the list sent to its last row in view. */
  readonly list: ListHold;
  /** Whether the platform the gallery runs on can open the phone's settings; `false` until the gallery says. */
  readonly canOpenSettings: boolean;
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

/**
 * How long before the scene's present the connection dropped, while it is
 * not connected: a stand-in, since the fixtures do not say. Reconnecting is
 * the first `OFFLINE_AFTER_MS` of a drop, so it dropped half that ago; any
 * other state not connected came later, once that time and a line's wait
 * for its answer had passed. Returns `null` while connected.
 */
function droppedForMs(state: ConnectionState): number | null {
  switch (state) {
    case "connected":
      return null;
    case "reconnecting":
      return OFFLINE_AFTER_MS / 2;
    case "offline":
    case "busy":
    case "replaced":
    case "stopped":
      return OFFLINE_AFTER_MS + REPLY_WAIT_MS;
  }
}

/**
 * What the phone knows of when it was not listening in `fixture`, as the app
 * would hold it: nothing before its first welcome; after it, everything heard
 * but the drop it is in now, a stretch still open, its start a stand-in
 * (`droppedForMs`).
 */
function sceneListening(fixture: SceneFixture): Listening {
  const { connection, nowMs } = fixture;
  if (connection.lastWelcome === null) {
    return NOT_YET_LISTENING;
  }
  const droppedFor = droppedForMs(connection.state);
  return {
    hasConnected: true,
    stretches:
      droppedFor === null ? [] : [{ fromMs: nowMs - droppedFor, toMs: null }],
  };
}

/**
 * The room state before `fixture`'s, made from what the scene keeps apart;
 * `null` when it keeps none. With a room before, the reader alone in it under
 * the name they had there. With a name just changed, the scene's own room
 * with the reader under no name, which no part draws.
 */
function sceneBefore(fixture: SceneFixture): RoomState | null {
  const { roomState, apart, nowMs } = fixture;
  if (roomState === null) {
    return null;
  }
  const { you, room } = roomState;
  if (apart.previous !== null) {
    const reader = {
      memberKey: you,
      nickname: apart.previous.readerNickname,
      isLive: true,
    };
    return roomStateOf({
      reason: "reply",
      you,
      room: {
        id: apart.previous.roomId,
        callSign: "Kilo 7",
        beganAtMs: nowMs,
        members: [reader],
      },
      reachM: null,
    });
  }
  if (apart.isNameJustChanged && room !== null) {
    const members = room.members.map((member) =>
      member.memberKey === you ? { ...member, nickname: "" } : member,
    );
    return roomStateOf({
      reason: "reply",
      you,
      room: { ...room, members },
      reachM: null,
    });
  }
  return null;
}

/** What the page has noted of `fixture`'s room states: the room before, where the scene keeps one, then its own, each with every line of the scene's log known. */
function sceneChange(fixture: SceneFixture): RoomChange {
  const before = sceneBefore(fixture);
  const lines = lineKeysOf(fixture.log.entries);
  const noted =
    before === null ? NO_CHANGE : noteRoomState(NO_CHANGE, before, lines);
  return noteRoomState(noted, fixture.roomState, lines);
}

/** What the reader of a scene may do with shouts: the server takes them, and they have not shouted. */
const SCENE_SHOUTS: ShoutState = {
  roomId: "0-1",
  isOn: true,
  maxLength: 140,
  radiusM: 1_000,
  cooldownMs: 600_000,
  nextAtMs: null,
};

/**
 * The room page's inputs for `fixture`, with what the gallery holds of it:
 * held, with what the app holds today; as the mockup has it, with the
 * fixture's figure numbers and room name as well.
 */
export function sceneInputs(
  fixture: SceneFixture,
  held: SceneHeld,
  data: SceneData,
): RoomPageInputs {
  const isMock = data === "mock";
  return {
    connectionState: fixture.connection.state,
    roomState: fixture.roomState,
    reportStatus: fixture.report,
    entries: fixture.log.entries,
    seen: fixture.seenNicknames,
    hide: held.hide,
    listening: held.listening,
    another: fixture.anotherName,
    filter: SCENE_FILTER,
    polls: null,
    draft: held.draft,
    nowMs: fixture.nowMs,
    open: held.open,
    list: held.list,
    canAskLocationAgain: false,
    isAskingLocationAgain: false,
    canOpenSettings: isMock || held.canOpenSettings,
    cues: isMock ? fixture.apart.figureNumbers : null,
    roomName: isMock
      ? fixture.apart.roomName
      : (fixture.roomState?.room?.callSign ?? null),
    isBeforeQuestion: fixture.apart.isBeforeLocation,
    change: held.change,
    voice: NO_VOICE,
    silence: NO_SILENCE,
    shouts: SCENE_SHOUTS,
  };
}

/** The rule a scene's text is drawn with, `hider`'s, as the scene's filter choice gives it. */
export function sceneHide(hider: WordHider): WordHider {
  return ruleFor(SCENE_FILTER, hider);
}

/** What the gallery holds of a fixture: its sheet, draft, filter, listening state, room change, list position and platform settings capability. */
export function sceneStart(fixture: SceneFixture, hide: WordHider): SceneHeld {
  return {
    open: fixture.open,
    draft: fixture.draft,
    hide,
    listening: sceneListening(fixture),
    change: sceneChange(fixture),
    list:
      fixture.list.kind === "older"
        ? {
            place: {
              kind: "older",
              lastKeyInView: fixture.list.lastKeyInView,
              lastSeenKey: fixture.list.lastSeenKey,
            },
            pull: { count: 0, toKey: fixture.list.lastKeyInView },
          }
        : FIRST_HOLD,
    canOpenSettings: false,
  };
}

/** The page's insets in `fixture`'s frame. */
export function sceneInsets(fixture: SceneFixture): PageInsets {
  return { top: fixture.frame.topInset, bottom: fixture.frame.bottomInset };
}

/** The keys of a scene's later features, which do nothing: no scene records, plays, silences, shouts or pauses. */
export const STILL_FEATURES: Pick<
  RoomPageActions,
  | "recordVoice"
  | "sendVoice"
  | "discardVoice"
  | "closeVoiceNotice"
  | "playVoice"
  | "seekVoice"
  | "voicePositionMs"
  | "voiceLevels"
  | "pickMember"
  | "silenceMember"
  | "shout"
  | "pause"
  | "openMessage"
> = {
  openMessage: () => undefined,
  pickMember: doNothing,
  silenceMember: doNothing,
  shout: () => Promise.resolve(null),
  pause: doNothing,
  recordVoice: doNothing,
  sendVoice: doNothing,
  discardVoice: doNothing,
  closeVoiceNotice: doNothing,
  playVoice: doNothing,
  seekVoice: doNothing,
  voicePositionMs: () => 0,
  voiceLevels: () => [],
};

function doNothing() {
  // A scene is still.
}
