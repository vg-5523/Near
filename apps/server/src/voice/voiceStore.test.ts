import { describe, expect, it } from "vitest";
import { VoiceCounts } from "./voiceCounts.ts";
import { VoiceStore } from "./voiceStore.ts";

/** A store that holds at most 100 bytes, with a memo `id` of `bytes` bytes in `roomId` for `players`. */
function withMemo(
  store: VoiceStore,
  id: string,
  players: readonly string[],
  roomId = "r1",
  bytes = 10,
): void {
  const upload = {
    uploadId: `u-${id}`,
    roomId,
    durationMs: 1,
    bars: [],
    sizeBytes: bytes,
  };
  expect(store.open("m1", upload)).toBe(true);
  store.put("m1", `u-${id}`, 0, Buffer.alloc(bytes, 7).toString("base64"));
  store.deliver("m1", `u-${id}`, id, players);
}

describe("VoiceStore", () => {
  it("counts an open upload at its full size, and gives the room back when it closes or is replaced", () => {
    const store = new VoiceStore(100);
    const upload = {
      uploadId: "a",
      roomId: "r1",
      durationMs: 1,
      bars: [],
      sizeBytes: 60,
    };
    expect(store.open("m1", upload)).toBe(true);
    expect(store.heldBytes).toBe(60);
    expect(store.open("m2", { ...upload, uploadId: "b" })).toBe(false);
    expect(store.open("m1", { ...upload, uploadId: "c", sizeBytes: 100 })).toBe(
      true,
    );
    expect(store.upload("m1", "a")).toBe(null);
    store.closeUpload("m1", "a");
    expect(store.heldBytes).toBe(100);
    store.closeUpload("m1", "c");
    expect(store.heldBytes).toBe(0);
  });

  it("drops a memo once everyone who could play it has left, and not before", () => {
    const store = new VoiceStore(100);
    withMemo(store, "memo", ["m1", "m2"]);
    withMemo(store, "other", ["m1"], "r2");
    expect(store.memberLeft("r1", "m1")).toEqual([]);
    expect(store.piece("memo", "m1", 0)).toBe(null);
    expect(store.piece("memo", "m2", 0)).not.toBe(null);
    expect(store.memberLeft("r1", "m3")).toEqual([]);
    expect(store.memberLeft("r1", "m2")).toEqual(["memo"]);
    expect(store.heldBytes).toBe(10);
    expect(store.memoCount).toBe(1);
  });

  it("drops every memo of a room that ended, and no other room's", () => {
    const store = new VoiceStore(100);
    withMemo(store, "a", ["m1"]);
    withMemo(store, "b", ["m2"]);
    withMemo(store, "c", ["m2"], "r2");
    expect(store.roomEnded("r1")).toEqual(["a", "b"]);
    expect(store.heldBytes).toBe(10);
  });

  it("has no piece past a memo's end", () => {
    const store = new VoiceStore(100);
    withMemo(store, "memo", ["m1"]);
    expect(store.piece("memo", "m1", 1)).toBe(null);
  });
});

describe("VoiceCounts", () => {
  it("says when the oldest counted memo is a window old, and forgets people whose memos all are", () => {
    const counts = new VoiceCounts({ sendLimit: 2, sendWindowMs: 100 });
    counts.recordDelivery("m1", 0);
    expect(counts.nextAtMs("m1", 10)).toBe(null);
    counts.recordDelivery("m1", 50);
    expect(counts.nextAtMs("m1", 99)).toBe(100);
    expect(counts.nextAtMs("m1", 100)).toBe(null);
    counts.recordDelivery("m2", 150);
    expect(counts.memberCount).toBe(1);
  });
});
