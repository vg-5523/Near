/**
 * Tests of the reader's cuss filter choice, by cases 4, 5, 12 and 13 of
 * `docs/specs/006-cuss-filter.md`: how it is read from storage, toggled and
 * saved, and which rule each choice draws texts with.
 *
 * "zorp" is a made-up listed word.
 */

import { describe, expect, it } from "vitest";
import { SHOW_EVERYTHING, createWordHider } from "./cussFilter";
import {
  FILTER_DEFAULT_IS_ON,
  UNREAD_CHOICE,
  afterSave,
  afterStoredRead,
  afterToggle,
  ruleFor,
  storedFilterChoice,
  type FilterChoice,
} from "./cussFilterChoice";

const hider = createWordHider(["zorp"]);

/** The choice once `stored` has been read. */
function readAs(stored: string | null): FilterChoice {
  return afterStoredRead(UNREAD_CHOICE, stored);
}

describe("006 cuss filter cases", () => {
  it("case 4, in part: the rule depends only on the reader's own choice, so 60 readers with it on see a word hidden and 40 with it off see it as sent", () => {
    const text = "a zorp message";
    const choices = Array.from({ length: 100 }, (_, i) =>
      readAs(storedFilterChoice(i < 60)),
    );
    const shown = choices.map((choice) => ruleFor(choice, hider)(text));
    expect(shown.filter((one) => one === "a **** message").length).toBe(60);
    expect(shown.filter((one) => one === text).length).toBe(40);
  });

  it("case 5: a choice turned off, stored and read on the next open, is off", () => {
    const turnedOff = afterToggle(readAs(null));
    expect(turnedOff.isOn).toBe(false);
    if (turnedOff.isOn === null) {
      throw new Error("A read choice toggled to an unread one.");
    }
    const reopened = readAs(storedFilterChoice(turnedOff.isOn));
    expect(reopened.isOn).toBe(false);
    expect(ruleFor(reopened, hider)("zorp")).toBe("zorp");
  });

  it("case 12: with nothing stored the filter is on, and it hides before the stored choice is read", () => {
    expect(FILTER_DEFAULT_IS_ON).toBe(true);
    expect(readAs(null).isOn).toBe(true);
    expect(ruleFor(readAs(null), hider)("zorp")).toBe("****");
    expect(UNREAD_CHOICE.isOn).toBeNull();
    expect(ruleFor(UNREAD_CHOICE, hider)("zorp")).toBe("****");
  });

  it("case 13: turning it on hides every message drawn, and turning it off shows them again", () => {
    const messages = ["zorp one", "two zorp", "three zorp three"];
    const off = readAs(storedFilterChoice(false));
    expect(messages.map(ruleFor(off, hider))).toEqual(messages);
    const on = afterToggle(off);
    expect(messages.map(ruleFor(on, hider))).toEqual([
      "**** one",
      "two ****",
      "three **** three",
    ]);
    expect(messages.map(ruleFor(afterToggle(on), hider))).toEqual(messages);
  });
});

describe("the stored choice", () => {
  it("reads a value it does not know as the default", () => {
    expect(readAs("maybe").isOn).toBe(FILTER_DEFAULT_IS_ON);
  });

  it("ignores a stored choice read after the reader has changed it", () => {
    const changed = afterToggle(readAs(storedFilterChoice(true)));
    expect(afterStoredRead(changed, storedFilterChoice(true))).toBe(changed);
  });

  it("does not toggle a choice that has not been read", () => {
    expect(afterToggle(UNREAD_CHOICE)).toBe(UNREAD_CHOICE);
  });

  it("says so when the save of the last change failed, and stops saying so after a change that saved", () => {
    const turnedOn = afterToggle(readAs(storedFilterChoice(false)));
    const failed = afterSave(turnedOn, turnedOn.changeCount, false);
    expect(failed.isSaveFailed).toBe(true);
    expect(failed.isOn).toBe(true);
    const turnedOff = afterToggle(failed);
    expect(turnedOff.isSaveFailed).toBe(false);
    expect(afterSave(turnedOff, turnedOff.changeCount, true).isSaveFailed).toBe(
      false,
    );
  });

  it("ignores the answer of a save that a later change has overtaken", () => {
    const first = afterToggle(readAs(null));
    const second = afterToggle(first);
    expect(afterSave(second, first.changeCount, false)).toBe(second);
  });
});
