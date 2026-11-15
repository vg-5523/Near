/**
 * The sandbox page: dots a person adds, drags and removes, grouped by spec 001's
 * calculation 2 on every change, with its six parameters adjustable.
 *
 * Local only: it talks to no server and knows nothing of real users. Each dot is
 * handed to `formGroups` as a user at a real `Position`, so what the page shows is
 * what that calculation returns. While "Remember who is together" is ticked, the
 * groups of the last result are handed in as the rooms, as the server hands in
 * its rooms; "Forget who is together" clears them.
 *
 * Owns: the dots, the gesture in progress, the memory of who is together, and
 * when the calculation runs (at most once per animation frame, and only after
 * the dots or the parameters change).
 * Delegates: the grouping, to `@proximity/shared`; the room numbers and the
 * rooms handed in, to `room-memory.ts`; drawing, to `scene.ts`; the panel's
 * text, to `summary.ts`; the parameter inputs, to `parameter-form.ts`; canvas
 * geometry, to `viewport.ts`.
 * Invariants: one gesture at a time, owned by the pointer that started it; every
 * other pointer, and a right-click during a gesture, is ignored until it ends. A
 * right press that began while a gesture existed never removes a user, even when
 * it is released after the gesture ended. A gesture ends as soon as its left
 * button is up, even while another button stays down. A dragged dot's centre
 * stays inside the drawing area.
 */

import "./style.css";
import {
  InvalidParameterError,
  RepeatedUserError,
  STARTING_GROUP_PARAMETERS,
  formGroups,
} from "@proximity/shared";
import { findElement } from "./dom.ts";
import {
  fillParameters,
  findParameterForm,
  readParameters,
} from "./parameter-form.ts";
import {
  ResultMismatchError,
  forgetGroupColours,
  keepGroupColours,
  lowestFoundingMemberId,
} from "./group-look.ts";
import { NO_MEMORY, remember, roomsToHand } from "./room-memory.ts";
import { drawBlank, drawScene, type Dot, type Outcome } from "./scene.ts";
import { writeFailure, writeSummary } from "./summary.ts";
import {
  panBy,
  toCanvas,
  toPosition,
  zoomAt,
  type CanvasPoint,
  type Viewport,
} from "./viewport.ts";

/** The scale the page opens at, chosen so that the spec's cases, from 40 m links to an 1100 m gap, read without zooming. */
const OPENING_METRES_PER_PX = 1.5;
/** How near the pointer must be to a dot's centre to pick it up, in CSS pixels. */
const HIT_RADIUS_PX = 9;
/** How far the pointer may move on empty ground and still count as a click: it adds a dot and moves nothing. */
const CLICK_SLOP_PX = 4;
const RANDOM_BATCH_SIZE = 100;
const ZOOM_STEP = 1.5;
const WHEEL_ZOOM_PER_PX = 0.0015;

type Gesture =
  | {
      readonly kind: "drag";
      readonly pointerId: number;
      readonly userId: string;
      /** The dot's centre minus the pointer at the press, kept for the whole drag. */
      readonly grabOffset: CanvasPoint;
    }
  | {
      readonly kind: "pan";
      readonly pointerId: number;
      readonly start: CanvasPoint;
      last: CanvasPoint;
      isMoved: boolean;
    };

const canvas = findElement("ground", HTMLCanvasElement);
const contextOrNull = canvas.getContext("2d");
if (contextOrNull === null) {
  throw new Error("This browser gives the sandbox no 2D canvas.");
}
const context = contextOrNull;
const form = findParameterForm();
const summaryElements = {
  status: findElement("status", HTMLElement),
  refusal: findElement("refusal", HTMLElement),
  groups: findElement("groups", HTMLElement),
  unplaced: findElement("unplaced", HTMLElement),
};
const showIds = findElement("show-ids", HTMLInputElement);
const rememberRooms = findElement("remember-rooms", HTMLInputElement);

const dots: Dot[] = [];
let nextUserNumber = 1;
let viewport: Viewport = {
  centreEastM: 0,
  centreNorthM: 0,
  metresPerPx: OPENING_METRES_PER_PX,
  widthPx: 0,
  heightPx: 0,
};
let gesture: Gesture | null = null;
let outcome: Outcome = {
  kind: "grouped",
  result: { groups: [], unplacedUserIds: [], outForWidthUserIds: [] },
  groupNumbers: [],
  linkDistanceM: STARTING_GROUP_PARAMETERS.linkDistanceM,
};
let memory = NO_MEMORY;
let isCalculationDue = true;
let isFrameRequested = false;
/** Whether the right button's latest press began while a gesture was in progress. */
let isRightPressFromGesture = false;

/**
 * Runs calculation 2 over the dots, handing in the remembered rooms while the
 * box is ticked, and remembers who it put together; a refusal becomes the
 * outcome the page shows and leaves the memory as it was.
 */
function calculate(): Outcome {
  try {
    const parameters = readParameters(form);
    const dotIds = dots.map((dot) => dot.userId);
    const result = formGroups(
      dots,
      parameters,
      rememberRooms.checked ? roomsToHand(memory, dotIds) : undefined,
    );
    const remembered = remember(memory, result, dotIds);
    memory = remembered.memory;
    return {
      kind: "grouped",
      result,
      groupNumbers: remembered.groupNumbers,
      linkDistanceM: parameters.linkDistanceM,
    };
  } catch (error) {
    if (
      error instanceof InvalidParameterError ||
      error instanceof RepeatedUserError
    ) {
      return { kind: "refused", reason: error.message };
    }
    throw error;
  }
}

/** Recalculates if the dots or the parameters changed, then draws, now. */
function render(): void {
  isFrameRequested = false;
  let calculationMs: number | null = null;
  if (isCalculationDue) {
    const startedAt = performance.now();
    outcome = calculate();
    calculationMs = performance.now() - startedAt;
    isCalculationDue = false;
  }
  try {
    if (calculationMs !== null && outcome.kind === "grouped") {
      keepGroupColours(outcome.result.groups.map(lowestFoundingMemberId));
    }
    const drawStartedAt = performance.now();
    drawScene(context, viewport, dots, outcome, showIds.checked);
    const drawingMs = performance.now() - drawStartedAt;
    if (calculationMs !== null) {
      writeSummary(summaryElements, dots, outcome, {
        calculationMs,
        drawingMs,
      });
    }
  } catch (error) {
    if (!(error instanceof ResultMismatchError)) {
      throw error;
    }
    drawBlank(context, viewport);
    writeFailure(summaryElements, dots.length, error.message);
  }
}

/** Draws again in the next frame, with the same groups: for a change of view only. */
function redrawSoon(): void {
  if (!isFrameRequested) {
    isFrameRequested = true;
    requestAnimationFrame(render);
  }
}

/** Runs the calculation again and draws in the next frame: for a change of the dots or the parameters. */
function recalculateSoon(): void {
  isCalculationDue = true;
  redrawSoon();
}

function addDot(point: CanvasPoint): void {
  dots.push({
    userId: `u${String(nextUserNumber)}`,
    position: toPosition(viewport, point),
  });
  nextUserNumber += 1;
  recalculateSoon();
}

/** The dot under `point`, the one drawn last when several overlap, or null when there is none. */
function dotAt(point: CanvasPoint): Dot | null {
  for (let i = dots.length - 1; i >= 0; i--) {
    const dot = dots[i];
    if (dot !== undefined) {
      const at = toCanvas(viewport, dot.position);
      if (Math.hypot(at.x - point.x, at.y - point.y) <= HIT_RADIUS_PX) {
        return dot;
      }
    }
  }
  return null;
}

function removeDot(userId: string): void {
  const index = dots.findIndex((dot) => dot.userId === userId);
  if (index !== -1) {
    dots.splice(index, 1);
    recalculateSoon();
  }
}

function pointOf(event: MouseEvent): CanvasPoint {
  return { x: event.offsetX, y: event.offsetY };
}

/**
 * Notes whether a right press began during a gesture. A right press while another
 * button is held arrives as a `pointermove` with `button` 2, a lone one as a
 * `pointerdown`.
 */
function noteRightPress(event: PointerEvent): void {
  if (event.button === 2) {
    isRightPressFromGesture = gesture !== null;
  }
}

function clamp(value: number, low: number, high: number): number {
  return Math.min(high, Math.max(low, value));
}

function startGesture(event: PointerEvent): void {
  if (gesture !== null || event.button !== 0) {
    return;
  }
  event.preventDefault();
  const point = pointOf(event);
  const hit = dotAt(point);
  if (hit !== null && event.shiftKey) {
    removeDot(hit.userId);
    return;
  }
  canvas.setPointerCapture(event.pointerId);
  if (hit === null) {
    gesture = {
      kind: "pan",
      pointerId: event.pointerId,
      start: point,
      last: point,
      isMoved: false,
    };
    return;
  }
  const centre = toCanvas(viewport, hit.position);
  gesture = {
    kind: "drag",
    pointerId: event.pointerId,
    userId: hit.userId,
    grabOffset: { x: centre.x - point.x, y: centre.y - point.y },
  };
}

function moveGesture(event: PointerEvent): void {
  if (gesture === null || event.pointerId !== gesture.pointerId) {
    return;
  }
  // The left button let go while another stays down: the gesture ends here, and
  // the other button's release later does nothing.
  if ((event.buttons & 1) === 0) {
    gesture = null;
    return;
  }
  const point = pointOf(event);
  if (gesture.kind === "drag") {
    const { userId, grabOffset } = gesture;
    const index = dots.findIndex((dot) => dot.userId === userId);
    if (index === -1) {
      gesture = null;
      return;
    }
    dots[index] = {
      userId,
      position: toPosition(viewport, {
        x: clamp(point.x + grabOffset.x, 0, viewport.widthPx),
        y: clamp(point.y + grabOffset.y, 0, viewport.heightPx),
      }),
    };
    recalculateSoon();
    return;
  }
  if (!gesture.isMoved) {
    const fromStartPx = Math.hypot(
      point.x - gesture.start.x,
      point.y - gesture.start.y,
    );
    if (fromStartPx <= CLICK_SLOP_PX) {
      return;
    }
    gesture.isMoved = true;
  }
  viewport = panBy(
    viewport,
    point.x - gesture.last.x,
    point.y - gesture.last.y,
  );
  gesture.last = point;
  redrawSoon();
}

function endGesture(event: PointerEvent): void {
  if (gesture === null || event.pointerId !== gesture.pointerId) {
    return;
  }
  if (event.type === "pointerup" && gesture.kind === "pan") {
    const point = pointOf(event);
    const fromStartPx = Math.hypot(
      point.x - gesture.start.x,
      point.y - gesture.start.y,
    );
    if (!gesture.isMoved && fromStartPx <= CLICK_SLOP_PX) {
      addDot(point);
    } else {
      viewport = panBy(
        viewport,
        point.x - gesture.last.x,
        point.y - gesture.last.y,
      );
      redrawSoon();
    }
  }
  gesture = null;
}

function wireCanvas(): void {
  canvas.addEventListener("pointerdown", noteRightPress);
  canvas.addEventListener("pointermove", noteRightPress);
  canvas.addEventListener("pointerdown", startGesture);
  canvas.addEventListener("pointermove", moveGesture);
  canvas.addEventListener("pointerup", endGesture);
  canvas.addEventListener("pointercancel", endGesture);
  canvas.addEventListener("lostpointercapture", endGesture);

  canvas.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    const isFromGesture = isRightPressFromGesture;
    isRightPressFromGesture = false;
    if (gesture !== null || isFromGesture) {
      return;
    }
    const hit = dotAt(pointOf(event));
    if (hit !== null) {
      removeDot(hit.userId);
    }
  });

  canvas.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
      viewport = zoomAt(
        viewport,
        pointOf(event),
        Math.exp(event.deltaY * WHEEL_ZOOM_PER_PX),
      );
      redrawSoon();
    },
    { passive: false },
  );

  // Draws in the resize's own callback: a resized canvas is blank until drawn.
  new ResizeObserver(() => {
    const ratio = window.devicePixelRatio;
    viewport = {
      ...viewport,
      widthPx: canvas.clientWidth,
      heightPx: canvas.clientHeight,
    };
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    render();
  }).observe(canvas);
}

function wireControls(): void {
  const inputs = [
    form.minRoomSize,
    form.linkDistanceM,
    form.reachLimitM,
    form.widenFactor,
    form.roomWidthLimitM,
    form.roomWidthMarginM,
  ];
  for (const input of inputs) {
    input.addEventListener("input", recalculateSoon);
  }
  findElement("reset-parameters", HTMLButtonElement).addEventListener(
    "click",
    () => {
      fillParameters(form, STARTING_GROUP_PARAMETERS);
      recalculateSoon();
    },
  );
  const addRandom = findElement("add-random", HTMLButtonElement);
  addRandom.textContent = `Add ${String(RANDOM_BATCH_SIZE)} users at random`;
  addRandom.addEventListener("click", () => {
    for (let i = 0; i < RANDOM_BATCH_SIZE; i++) {
      addDot({
        x: Math.random() * viewport.widthPx,
        y: Math.random() * viewport.heightPx,
      });
    }
  });
  findElement("clear", HTMLButtonElement).addEventListener("click", () => {
    dots.length = 0;
    forgetGroupColours();
    memory = NO_MEMORY;
    recalculateSoon();
  });
  findElement("forget-rooms", HTMLButtonElement).addEventListener(
    "click",
    () => {
      memory = NO_MEMORY;
      recalculateSoon();
    },
  );
  rememberRooms.addEventListener("change", recalculateSoon);
  const centre = (): CanvasPoint => ({
    x: viewport.widthPx / 2,
    y: viewport.heightPx / 2,
  });
  findElement("zoom-in", HTMLButtonElement).addEventListener("click", () => {
    viewport = zoomAt(viewport, centre(), 1 / ZOOM_STEP);
    redrawSoon();
  });
  findElement("zoom-out", HTMLButtonElement).addEventListener("click", () => {
    viewport = zoomAt(viewport, centre(), ZOOM_STEP);
    redrawSoon();
  });
  showIds.addEventListener("change", redrawSoon);
}

fillParameters(form, STARTING_GROUP_PARAMETERS);
wireCanvas();
wireControls();
recalculateSoon();
