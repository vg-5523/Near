/**
 * The sandbox page: dots a person adds, drags and removes, grouped by spec 001's
 * calculation 2 on every change, with its four parameters adjustable.
 *
 * Local only: it talks to no server and knows nothing of real users. Each dot is
 * handed to `formGroups` as a user at a real `Position`, so what the page shows is
 * what that calculation returns.
 *
 * Owns: the dots, the gesture in progress, and when the calculation runs (at most
 * once per animation frame, and only after the dots or the parameters change).
 * Delegates: the grouping, to `@proximity/shared`; drawing, to `scene.ts`; the
 * panel's text, to `summary.ts`; the parameter inputs, to `parameter-form.ts`;
 * canvas geometry, to `viewport.ts`.
 */

import "./style.css";
import {
  InvalidParameterError,
  RepeatedUserError,
  STARTING_GROUP_PARAMETERS,
  formGroups,
} from "@proximity/shared";
import {
  fillParameters,
  findParameterForm,
  readParameters,
} from "./parameter-form.ts";
import { drawScene, type Dot, type Outcome } from "./scene.ts";
import { writeSummary } from "./summary.ts";
import {
  panBy,
  toCanvas,
  toPosition,
  zoomAt,
  type CanvasPoint,
  type Viewport,
} from "./viewport.ts";

/** The scale the page opens at: a 40 m gap is about 27 px and an 1100 m gap fits the canvas. */
const OPENING_METRES_PER_PX = 1.5;
/** How near the pointer must be to a dot's centre to pick it up, in CSS pixels. */
const HIT_RADIUS_PX = 9;
/** How far the pointer may move on empty ground and still count as a click that adds a dot. */
const CLICK_SLOP_PX = 4;
const RANDOM_BATCH_SIZE = 100;
const ZOOM_STEP = 1.5;
const WHEEL_ZOOM_PER_PX = 0.0015;

type Gesture =
  | { readonly kind: "drag"; readonly index: number }
  | {
      readonly kind: "pan";
      readonly start: CanvasPoint;
      last: CanvasPoint;
      isMoved: boolean;
    };

function element<T extends HTMLElement>(id: string, type: new () => T): T {
  const found = document.getElementById(id);
  if (!(found instanceof type)) {
    throw new Error(
      `The sandbox page has no ${type.name} with the id "${id}".`,
    );
  }
  return found;
}

const canvas = element("ground", HTMLCanvasElement);
const contextOrNull = canvas.getContext("2d");
if (contextOrNull === null) {
  throw new Error("This browser gives the sandbox no 2D canvas.");
}
const context = contextOrNull;
const form = findParameterForm();
const summaryElements = {
  status: element("status", HTMLElement),
  refusal: element("refusal", HTMLElement),
  groups: element("groups", HTMLElement),
};
const showIds = element("show-ids", HTMLInputElement);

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
  result: { groups: [], unplacedUserIds: [] },
};
let isCalculationDue = true;
let isFrameRequested = false;

/** Runs calculation 2 over the dots, turning a refusal into the outcome the page shows. */
function calculate(): Outcome {
  try {
    return { kind: "grouped", result: formGroups(dots, readParameters(form)) };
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

function render(): void {
  isFrameRequested = false;
  let calculationMs: number | null = null;
  if (isCalculationDue) {
    const startedAt = performance.now();
    outcome = calculate();
    calculationMs = performance.now() - startedAt;
    isCalculationDue = false;
  }
  const drawStartedAt = performance.now();
  drawScene(context, viewport, dots, outcome, showIds.checked);
  const drawingMs = performance.now() - drawStartedAt;
  if (calculationMs !== null) {
    writeSummary(summaryElements, dots.length, outcome, {
      calculationMs,
      drawingMs,
    });
  }
}

function requestRender(isCalculating: boolean): void {
  isCalculationDue ||= isCalculating;
  if (!isFrameRequested) {
    isFrameRequested = true;
    requestAnimationFrame(render);
  }
}

function addDot(point: CanvasPoint): void {
  dots.push({
    userId: `u${String(nextUserNumber)}`,
    position: toPosition(viewport, point),
  });
  nextUserNumber += 1;
  requestRender(true);
}

/** The index of the dot under `point`, the one drawn last when several overlap, or null when there is none. */
function dotAt(point: CanvasPoint): number | null {
  for (let i = dots.length - 1; i >= 0; i--) {
    const dot = dots[i];
    if (dot !== undefined) {
      const at = toCanvas(viewport, dot.position);
      if (Math.hypot(at.x - point.x, at.y - point.y) <= HIT_RADIUS_PX) {
        return i;
      }
    }
  }
  return null;
}

function removeDot(index: number): void {
  dots.splice(index, 1);
  requestRender(true);
}

function pointOf(event: MouseEvent): CanvasPoint {
  return { x: event.offsetX, y: event.offsetY };
}

function wireCanvas(): void {
  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) {
      return;
    }
    const point = pointOf(event);
    const hit = dotAt(point);
    if (hit !== null && event.shiftKey) {
      removeDot(hit);
      return;
    }
    canvas.setPointerCapture(event.pointerId);
    gesture =
      hit === null
        ? { kind: "pan", start: point, last: point, isMoved: false }
        : { kind: "drag", index: hit };
  });

  canvas.addEventListener("pointermove", (event) => {
    if (gesture === null) {
      return;
    }
    const point = pointOf(event);
    if (gesture.kind === "drag") {
      const dot = dots[gesture.index];
      if (dot !== undefined) {
        dots[gesture.index] = {
          userId: dot.userId,
          position: toPosition(viewport, point),
        };
        requestRender(true);
      }
      return;
    }
    viewport = panBy(
      viewport,
      point.x - gesture.last.x,
      point.y - gesture.last.y,
    );
    gesture.last = point;
    gesture.isMoved ||=
      Math.hypot(point.x - gesture.start.x, point.y - gesture.start.y) >
      CLICK_SLOP_PX;
    requestRender(false);
  });

  canvas.addEventListener("pointerup", (event) => {
    if (gesture?.kind === "pan" && !gesture.isMoved) {
      addDot(pointOf(event));
    }
    gesture = null;
  });

  canvas.addEventListener("pointercancel", () => {
    gesture = null;
  });

  canvas.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    const hit = dotAt(pointOf(event));
    if (hit !== null) {
      removeDot(hit);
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
      requestRender(false);
    },
    { passive: false },
  );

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
    requestRender(false);
  }).observe(canvas);
}

function wireControls(): void {
  const inputs = [
    form.minRoomSize,
    form.linkDistanceM,
    form.reachLimitM,
    form.widenFactor,
  ];
  for (const input of inputs) {
    input.addEventListener("input", () => {
      requestRender(true);
    });
  }
  element("reset-parameters", HTMLButtonElement).addEventListener(
    "click",
    () => {
      fillParameters(form, STARTING_GROUP_PARAMETERS);
      requestRender(true);
    },
  );
  element("add-random", HTMLButtonElement).addEventListener("click", () => {
    for (let i = 0; i < RANDOM_BATCH_SIZE; i++) {
      addDot({
        x: Math.random() * viewport.widthPx,
        y: Math.random() * viewport.heightPx,
      });
    }
  });
  element("clear", HTMLButtonElement).addEventListener("click", () => {
    dots.length = 0;
    requestRender(true);
  });
  const centre = (): CanvasPoint => ({
    x: viewport.widthPx / 2,
    y: viewport.heightPx / 2,
  });
  element("zoom-in", HTMLButtonElement).addEventListener("click", () => {
    viewport = zoomAt(viewport, centre(), 1 / ZOOM_STEP);
    requestRender(false);
  });
  element("zoom-out", HTMLButtonElement).addEventListener("click", () => {
    viewport = zoomAt(viewport, centre(), ZOOM_STEP);
    requestRender(false);
  });
  showIds.addEventListener("change", () => {
    requestRender(false);
  });
}

fillParameters(form, STARTING_GROUP_PARAMETERS);
wireCanvas();
wireControls();
requestRender(true);
