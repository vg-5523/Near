import { describe, expect, it } from "vitest";
import { MAX_SILENCED, SilenceStore } from "./silenceStore.ts";

describe("SilenceStore", () => {
  it("keeps each user's silenced members apart, each once, until they are heard again", () => {
    const store = new SilenceStore();
    expect(store.silence("u1", "m2")).toBe(true);
    expect(store.silence("u1", "m2")).toBe(true);
    expect(store.silence("u1", "m3")).toBe(true);
    expect(store.silencedBy("u1")).toEqual(["m2", "m3"]);
    expect(store.silencedBy("u2")).toEqual([]);
    store.hear("u2", "m2");
    store.hear("u1", "m2");
    expect(store.silencedBy("u1")).toEqual(["m3"]);
    store.hear("u1", "m3");
    expect(store.silencedBy("u1")).toEqual([]);
  });

  it(`refuses one more than ${String(MAX_SILENCED)}, and takes one again once another is heard`, () => {
    const store = new SilenceStore();
    for (let i = 0; i < MAX_SILENCED; i += 1) {
      expect(store.silence("u1", `m${String(i)}`)).toBe(true);
    }
    expect(store.silence("u1", "one more")).toBe(false);
    expect(store.silence("u1", "m0")).toBe(true);
    expect(store.silencedBy("u1")).toHaveLength(MAX_SILENCED);
    store.hear("u1", "m0");
    expect(store.silence("u1", "one more")).toBe(true);
  });
});
