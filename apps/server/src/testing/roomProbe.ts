/**
 * A probe feature for the tests of the rooms offer: a feature that follows
 * rooms, keeps everything it was told in order, can send from inside a
 * listener, and answers one request with what `rooms` shows its asker.
 *
 * A test-only event cannot be sent, because the transport finds events in the
 * protocol alone, so a probe that marks where it sent something sends
 * `connection:welcome` with a counter, from 1, as its mark.
 */

import { z } from "zod";
import {
  MAX_SENT_ROOM_ID_LENGTH,
  connectionWelcome,
  defineRequest,
  type EventPayload,
} from "@proximity/shared/protocol";
import type { Scheduler } from "../clock.ts";
import { handle, type FeatureFactory } from "../feature.ts";
import type { MessageNotice, Rooms, RoomsChange } from "../featureRooms.ts";

/** The probe's request: what `rooms` shows the asker about the room they name, and how much the probe has been told. */
export const probeAsk = defineRequest({
  name: "probe:ask",
  payload: z.object({ roomId: z.string().max(MAX_SENT_ROOM_ID_LENGTH) }),
  data: z.object({
    asker: z.string().nullable(),
    members: z.array(z.string()).nullable(),
    changesTold: z.number(),
  }),
  codes: [],
});

/** One thing the probe was told, in order. */
export type Told =
  | { readonly kind: "change"; readonly change: RoomsChange }
  | { readonly kind: "message"; readonly notice: MessageNotice };

/** A probe, and what it was told. */
export interface RoomProbe {
  readonly factory: FeatureFactory;
  /** Everything the probe's listeners were told, in order. */
  readonly told: Told[];
  /** The changes alone. */
  changes(): RoomsChange[];
  /** The rooms the probe was handed; throws before its factory has run. */
  rooms(): Rooms;
  /** The guarded scheduler the probe was handed; throws before its factory has run. */
  scheduler(): Scheduler;
  /** Called from inside the probe's `roomsChanged`, after it has kept the change. */
  onChange: ((change: RoomsChange, rooms: Rooms) => void) | null;
  /** Called from inside the probe's `messageDelivered`, after it has kept the notice. */
  onMessage: ((notice: MessageNotice, rooms: Rooms) => void) | null;
  /** The next mark the probe sends, from 1: a `connection:welcome` payload. */
  nextMark(): EventPayload<"connection:welcome">;
}

/** Makes a probe that listens under `name`. */
export function createRoomProbe(name = "probe"): RoomProbe {
  const told: Told[] = [];
  let handed: { rooms: Rooms; scheduler: Scheduler } | null = null;
  let marks = 0;

  function parts() {
    if (handed === null) {
      throw new Error("The probe's factory has not run.");
    }
    return handed;
  }

  const probe: RoomProbe = {
    told,
    changes: () =>
      told.flatMap((each) => (each.kind === "change" ? [each.change] : [])),
    rooms: () => parts().rooms,
    scheduler: () => parts().scheduler,
    onChange: null,
    onMessage: null,
    nextMark: () => ({ serverTimeMs: ++marks }),
    factory: ({ rooms, scheduler }) => {
      handed = { rooms, scheduler };
      rooms.listen(name, {
        roomsChanged(change) {
          told.push({ kind: "change", change });
          probe.onChange?.(change, rooms);
        },
        messageDelivered(notice) {
          told.push({ kind: "message", notice });
          probe.onMessage?.(notice, rooms);
        },
      });
      return {
        name,
        requests: [
          handle(probeAsk, (context, { roomId }) => {
            const asker = rooms.askerIn(context.userId, roomId);
            return {
              ok: true,
              data: {
                asker: asker?.memberKey ?? null,
                members:
                  asker?.room.members.map((member) => member.memberKey) ?? null,
                changesTold: probe.changes().length,
              },
            };
          }),
        ],
      };
    },
  };
  return probe;
}

/** Sends the probe's next mark to every connected member of `roomId`. */
export function markRoom(probe: RoomProbe, rooms: Rooms, roomId: string): void {
  rooms.sendToRoom(roomId, connectionWelcome.name, probe.nextMark());
}
