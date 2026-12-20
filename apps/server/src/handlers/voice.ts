/**
 * Voice memos (`docs/specs/009-voice-memos.md`): a member uploads a
 * recording and sends it to their room, the members connected then are told
 * of it, and each of them can fetch its audio until it expires, its room ends
 * or they leave.
 *
 * It follows the rooms through `start.rooms` alone. A memo never moves: when
 * its room ends, by a merge or any other way, its audio is dropped, and a
 * member who leaves a room can play none of its memos again, back in it or
 * not. An upload is for the room it was opened for, and is refused when its
 * sender is in another by the time it is sent.
 *
 * Who was told of a memo is who was connected, which the rooms do not say:
 * it is held by the memo's id, which only those phones know. A member of the
 * room whose app was closed could play it only by guessing 128 random bits.
 *
 * With no `voice` in the config the server takes no memos: `voice:state`
 * says so, `voice:start` is refused `OFF`, and nothing is ever pushed.
 *
 * Owns: wiring the store, the counts, the timers and the sends together.
 * Delegates: the audio and who may play it, to `voiceStore.ts`; the send
 * limit, to `voiceCounts.ts`.
 * Invariants: no audio and no memo id is ever logged; only room ids, sizes
 * and lengths are.
 */

import {
  voiceFetch,
  voicePiece,
  voiceSend,
  voiceStart,
  voiceState,
  type VoiceState,
} from "@proximity/shared/protocol";
import type { Cancel, Scheduler } from "../clock.ts";
import {
  handle,
  type FeatureFactory,
  type FeatureStart,
  type RequestHandler,
} from "../feature.ts";
import type { Rooms } from "../featureRooms.ts";
import { STARTING_VOICE_CONFIG, type VoiceConfig } from "../config.ts";
import type { Random } from "../random.ts";
import { checkVoiceConfig } from "../voice/voiceConfig.ts";
import { VoiceCounts } from "../voice/voiceCounts.ts";
import { VoiceStore } from "../voice/voiceStore.ts";

/** What the requests and the listener share. */
interface VoiceCore {
  readonly isOn: boolean;
  readonly settings: VoiceConfig;
  readonly store: VoiceStore;
  readonly counts: VoiceCounts;
  readonly log: FeatureStart["log"];
  stateFor(roomId: string, memberKey: string): VoiceState;
  /** Tells a member what they may do in the room. */
  tellState(roomId: string, memberKey: string): void;
  /** Drops a memo `playableMs` from now. */
  expireMemo(memoId: string): void;
  /** Forgets the timers of memos already dropped. */
  forget(memoIds: readonly string[]): void;
}

/** An id of 128 random bits, in hex. */
function drawId(random: Random): string {
  return Array.from({ length: 32 }, () => random.below(16).toString(16)).join(
    "",
  );
}

function createCore(start: FeatureStart, rooms: Rooms): VoiceCore {
  const { clock, scheduler } = start;
  const settings = start.config.voice ?? STARTING_VOICE_CONFIG;
  checkVoiceConfig(settings);
  const isOn = start.config.voice !== undefined;
  const store = new VoiceStore(settings.maxTotalBytes);
  const counts = new VoiceCounts(settings);
  const expiries = new Map<string, Cancel>();
  const core: VoiceCore = {
    isOn,
    settings,
    store,
    counts,
    log: start.log.child({ feature: "voice" }),
    stateFor: (roomId, memberKey) => ({
      roomId,
      isOn,
      maxDurationMs: settings.maxDurationMs,
      sendLimit: settings.sendLimit,
      sendWindowMs: settings.sendWindowMs,
      nextAtMs: counts.nextAtMs(memberKey, clock.now()),
    }),
    tellState(roomId, memberKey) {
      rooms.sendToMember(
        memberKey,
        "voice:changed",
        core.stateFor(roomId, memberKey),
      );
    },
    expireMemo(memoId) {
      const cancel = scheduler.after(settings.playableMs, () => {
        expiries.delete(memoId);
        store.drop(memoId);
        return Promise.resolve();
      });
      expiries.set(memoId, cancel);
    },
    forget(memoIds) {
      for (const memoId of memoIds) {
        expiries.get(memoId)?.();
        expiries.delete(memoId);
      }
    },
  };
  return core;
}

/** Follows every calculation: drops an ended room's memos, takes a leaver off the memos of the room they left, and tells a newcomer what they may do. */
function followRooms(core: VoiceCore, rooms: Rooms): void {
  const { store } = core;
  rooms.listen("voice", {
    roomsChanged({ moves, ended }) {
      for (const { roomId } of ended) {
        core.forget(store.roomEnded(roomId));
      }
      for (const { memberKey, from, to } of moves) {
        if (from !== null) {
          core.forget(store.memberLeft(from, memberKey));
        }
        if (to !== null && core.isOn) {
          core.tellState(to, memberKey);
        }
      }
    },
  });
}

/** Opens an upload that closes by itself after `uploadMs`. */
function startRequest(
  core: VoiceCore,
  rooms: Rooms,
  scheduler: Scheduler,
): RequestHandler {
  const { settings, store, counts } = core;
  return handle(
    voiceStart,
    ({ userId, clock, random }, { roomId, durationMs, bars, sizeBytes }) => {
      if (!core.isOn) {
        return { ok: false, code: "OFF" };
      }
      const asker = rooms.askerIn(userId, roomId);
      if (asker === null) {
        return { ok: false, code: "WRONG_ROOM" };
      }
      const { memberKey } = asker;
      if (counts.nextAtMs(memberKey, clock.now()) !== null) {
        return { ok: false, code: "TOO_MANY" };
      }
      if (durationMs > settings.maxDurationMs) {
        return { ok: false, code: "TOO_LONG" };
      }
      if (sizeBytes > settings.maxBytes) {
        return { ok: false, code: "TOO_BIG" };
      }
      const uploadId = drawId(random);
      if (
        !store.open(memberKey, {
          uploadId,
          roomId,
          durationMs,
          bars,
          sizeBytes,
        })
      ) {
        core.log.warn("voice memo refused, the server is full", {
          heldBytes: store.heldBytes,
        });
        return { ok: false, code: "SERVER_FULL" };
      }
      // A later upload of theirs has another id, which this leaves alone.
      scheduler.after(settings.uploadMs, () => {
        store.closeUpload(memberKey, uploadId);
        return Promise.resolve();
      });
      return { ok: true, data: { uploadId } };
    },
  );
}

/** Delivers an upload: its memo is told to the room, and its sender is told when they may send again. */
function sendRequest(core: VoiceCore, rooms: Rooms): RequestHandler {
  const { settings, store, counts } = core;
  return handle(voiceSend, ({ userId, clock, random }, { uploadId }) => {
    const memberKey = rooms.memberKeyOf(userId);
    const upload =
      memberKey === null ? null : store.upload(memberKey, uploadId);
    if (memberKey === null || upload === null) {
      return { ok: false, code: "NO_UPLOAD" };
    }
    const { roomId, durationMs, bars, sizeBytes } = upload;
    const members = rooms.askerIn(userId, roomId)?.room.members;
    const sender = members?.find((member) => member.memberKey === memberKey);
    if (members === undefined || sender === undefined) {
      store.closeUpload(memberKey, uploadId);
      return { ok: false, code: "WRONG_ROOM" };
    }
    const sentAtMs = clock.now();
    if (!store.isWhole(memberKey, uploadId)) {
      return { ok: false, code: "INCOMPLETE" };
    }
    const memoId = drawId(random);
    store.deliver(
      memberKey,
      uploadId,
      memoId,
      members.map((member) => member.memberKey),
    );
    core.expireMemo(memoId);
    counts.recordDelivery(memberKey, sentAtMs);
    rooms.sendToRoom(roomId, "voice:delivered", {
      memoId,
      roomId,
      memberKey,
      nickname: sender.nickname,
      sentAtMs,
      durationMs,
      bars,
      sizeBytes,
      expiresAtMs: sentAtMs + settings.playableMs,
    });
    core.tellState(roomId, memberKey);
    rooms.noteDelivered({ id: memoId, roomId, memberKey, sentAtMs });
    core.log.debug("voice memo delivered", {
      roomId,
      durationMs,
      sizeBytes,
      heldBytes: store.heldBytes,
    });
    return { ok: true, data: { memoId } };
  });
}

/** The feature's other three requests. */
function smallRequests(core: VoiceCore, rooms: Rooms): RequestHandler[] {
  const { store } = core;
  return [
    handle(voiceState, ({ userId }, { roomId }) => {
      const asker = rooms.askerIn(userId, roomId);
      return asker === null
        ? { ok: false, code: "WRONG_ROOM" }
        : { ok: true, data: core.stateFor(roomId, asker.memberKey) };
    }),
    handle(voicePiece, ({ userId }, { uploadId, index, data }) => {
      const memberKey = rooms.memberKeyOf(userId);
      if (memberKey === null || store.upload(memberKey, uploadId) === null) {
        return { ok: false, code: "NO_UPLOAD" };
      }
      return store.put(memberKey, uploadId, index, data)
        ? { ok: true, data: {} }
        : { ok: false, code: "BAD_PIECE" };
    }),
    handle(voiceFetch, ({ userId }, { memoId, index }) => {
      const memberKey = rooms.memberKeyOf(userId);
      const data =
        memberKey === null ? null : store.piece(memoId, memberKey, index);
      return data === null
        ? { ok: false, code: "GONE" }
        : { ok: true, data: { data } };
    }),
  ];
}

/** Lets the members of a room send it a few seconds of their voice, and play what was sent while they were there. */
export const voiceFeature: FeatureFactory = (start) => {
  const { rooms } = start;
  const core = createCore(start, rooms);
  followRooms(core, rooms);
  return {
    name: "voice",
    requests: [
      startRequest(core, rooms, start.scheduler),
      sendRequest(core, rooms),
      ...smallRequests(core, rooms),
    ],
  };
};
