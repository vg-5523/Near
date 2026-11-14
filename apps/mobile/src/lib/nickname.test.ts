/**
 * Tests of making, keeping and loading a nickname.
 */

import { describe, expect, it } from "vitest";
import { nicknameSchema } from "@proximity/shared/protocol";
import {
  createStoredNicknameLoader,
  makeNickname,
  storedOrNewNickname,
} from "./nickname";
import type { FillRandom } from "./randomString";

function bytes(...values: number[]): FillRandom {
  return (out) => {
    out.set(values.slice(0, out.length));
  };
}

describe("makeNickname", () => {
  it("makes two words, each picked by a byte's low 5 bits", () => {
    expect(makeNickname(bytes(0, 0))).toBe("Amber Badger");
    expect(makeNickname(bytes(31, 31))).toBe("Zesty Wren");
    expect(makeNickname(bytes(32 + 24, 19))).toBe("Quiet Otter");
  });

  it("always makes a nickname the protocol accepts", () => {
    for (let first = 0; first < 32; first++) {
      for (let second = 0; second < 32; second++) {
        const nickname = makeNickname(bytes(first, second));
        expect(nicknameSchema.safeParse(nickname).success).toBe(true);
      }
    }
  });
});

describe("storedOrNewNickname", () => {
  it("keeps a valid stored nickname, and replaces a missing or invalid one", () => {
    expect(storedOrNewNickname("Kind Owl", bytes(0, 0))).toEqual({
      nickname: "Kind Owl",
      isNew: false,
    });
    expect(storedOrNewNickname(null, bytes(0, 0))).toEqual({
      nickname: "Amber Badger",
      isNew: true,
    });
    expect(storedOrNewNickname("", bytes(0, 0)).isNew).toBe(true);
    expect(storedOrNewNickname("x".repeat(41), bytes(0, 0)).isNew).toBe(true);
    expect(storedOrNewNickname("Kind\nOwl", bytes(0, 0)).isNew).toBe(true);
  });
});

describe("createStoredNicknameLoader", () => {
  it("gives two loads at first open one nickname, made and written once", async () => {
    let stored: string | null = null;
    let writes = 0;
    let draws = 0;
    const load = createStoredNicknameLoader({
      read: async () => {
        await Promise.resolve();
        return stored;
      },
      write: async (nickname) => {
        await Promise.resolve();
        writes += 1;
        stored = nickname;
        return true;
      },
      fillRandom: (out) => {
        out.set([draws, draws + 1]);
        draws += 1;
      },
    });
    const [first, second] = await Promise.all([load(), load()]);
    expect(first.nickname).toBe(second.nickname);
    expect(writes).toBe(1);
    expect(draws).toBe(1);
    expect((await load()).isNew).toBe(false);
  });
});
