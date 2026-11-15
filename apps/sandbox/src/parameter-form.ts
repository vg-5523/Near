/**
 * The page's six inputs for calculation 2's parameters.
 *
 * The page does not check a value itself: whatever is typed goes to the
 * calculation, which refuses a value outside its range in its own words. An empty
 * or unreadable field is handed over as `NaN`, which the calculation refuses too.
 */

import type { GroupParameters } from "@proximity/shared";
import { findElement } from "./dom.ts";

/** The input element of each parameter. */
export interface ParameterForm {
  readonly minRoomSize: HTMLInputElement;
  readonly linkDistanceM: HTMLInputElement;
  readonly reachLimitM: HTMLInputElement;
  readonly widenFactor: HTMLInputElement;
  readonly roomWidthLimitM: HTMLInputElement;
  readonly roomWidthMarginM: HTMLInputElement;
}

/** Finds the six parameter inputs in the page. */
export function findParameterForm(): ParameterForm {
  return {
    minRoomSize: findElement("min-room-size", HTMLInputElement),
    linkDistanceM: findElement("link-distance", HTMLInputElement),
    reachLimitM: findElement("reach-limit", HTMLInputElement),
    widenFactor: findElement("widen-factor", HTMLInputElement),
    roomWidthLimitM: findElement("room-width-limit", HTMLInputElement),
    roomWidthMarginM: findElement("room-width-margin", HTMLInputElement),
  };
}

/** The parameters as the inputs hold them now. */
export function readParameters(form: ParameterForm): GroupParameters {
  return {
    minRoomSize: form.minRoomSize.valueAsNumber,
    linkDistanceM: form.linkDistanceM.valueAsNumber,
    reachLimitM: form.reachLimitM.valueAsNumber,
    widenFactor: form.widenFactor.valueAsNumber,
    roomWidthLimitM: form.roomWidthLimitM.valueAsNumber,
    roomWidthMarginM: form.roomWidthMarginM.valueAsNumber,
  };
}

/** Puts `parameters` into the inputs. */
export function fillParameters(
  form: ParameterForm,
  parameters: GroupParameters,
): void {
  form.minRoomSize.value = String(parameters.minRoomSize);
  form.linkDistanceM.value = String(parameters.linkDistanceM);
  form.reachLimitM.value = String(parameters.reachLimitM);
  form.widenFactor.value = String(parameters.widenFactor);
  form.roomWidthLimitM.value = String(parameters.roomWidthLimitM);
  form.roomWidthMarginM.value = String(parameters.roomWidthMarginM);
}
