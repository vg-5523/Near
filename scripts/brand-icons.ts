/**
 * `node scripts/brand-icons.ts`: draws the app's icons from the logo's SVG,
 * `apps/mobile/assets/brand/near-mark.svg`, into the same folder.
 *
 * It reads the SVG's geometry, a rounded tile and the filled squares of its
 * paths, and draws those rectangles scaled, with no other drawing library:
 *
 * - `icon.png`, 1024 square: the tile's colour to every edge, opaque, with no
 *   rounded corners, and the squares at 32 times their place in the SVG.
 * - `adaptive-icon.png`, 1024 square: transparent, the squares' grid centred
 *   and small enough that its corners stay inside Android's adaptive-icon
 *   safe zone, the centre circle 66 of the layer's 108 across.
 * - `favicon.png`, 48 square: the SVG as it draws itself, rounded tile and
 *   all, each pixel coloured by how much of it each shape covers.
 *
 * The SVG's paths are read for the subset it uses: `M`, `m`, `h`, `v`, `H`,
 * `V` and `z`, each closed subpath one rectangle. Anything else fails.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { deflateSync } from "node:zlib";

const BRAND = resolve(
  import.meta.dirname,
  "..",
  "apps",
  "mobile",
  "assets",
  "brand",
);

/** An opaque colour, each channel 0 to 255. */
interface Rgb {
  readonly r: number;
  readonly g: number;
  readonly b: number;
}

/** A rectangle in the SVG's units, its corners turned by `radius`. */
interface Shape {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
  readonly radius: number;
  readonly colour: Rgb;
}

/** The SVG's geometry: its view box's side and its shapes, back to front. */
interface Mark {
  readonly side: number;
  readonly tile: Shape;
  readonly squares: readonly Shape[];
}

function colourOf(hex: string): Rgb {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/iu.exec(hex);
  if (match === null) throw new Error(`not a colour: ${hex}`);
  return {
    r: Number.parseInt(match[1] ?? "", 16),
    g: Number.parseInt(match[2] ?? "", 16),
    b: Number.parseInt(match[3] ?? "", 16),
  };
}

function attribute(element: string, name: string): string {
  const match = new RegExp(`\\s${name}="([^"]*)"`, "u").exec(element);
  if (match?.[1] === undefined) throw new Error(`no ${name} in ${element}`);
  return match[1];
}

/** The rectangles of one path's `d`, each closed subpath one rectangle by its points' bounds. */
function rectsOfPath(d: string, colour: Rgb): Shape[] {
  const tokens = d.match(/[MmHhVvZz]|-?\d+(?:\.\d+)?/gu) ?? [];
  const shapes: Shape[] = [];
  let x = 0;
  let y = 0;
  let start = { x: 0, y: 0 };
  let points: { x: number; y: number }[] = [];
  let i = 0;
  const next = (): number => {
    const token = tokens[i++];
    if (token === undefined || !/\d/u.test(token)) {
      throw new Error(`a number expected in ${d}`);
    }
    return Number(token);
  };
  while (i < tokens.length) {
    const command = tokens[i++];
    switch (command) {
      case "M":
      case "m": {
        const dx = next();
        const dy = next();
        x = command === "M" ? dx : x + dx;
        y = command === "M" ? dy : y + dy;
        start = { x, y };
        points = [{ x, y }];
        break;
      }
      case "h":
        x += next();
        points.push({ x, y });
        break;
      case "H":
        x = next();
        points.push({ x, y });
        break;
      case "v":
        y += next();
        points.push({ x, y });
        break;
      case "V":
        y = next();
        points.push({ x, y });
        break;
      case "z":
      case "Z": {
        const xs = points.map((p) => p.x);
        const ys = points.map((p) => p.y);
        const left = Math.min(...xs);
        const top = Math.min(...ys);
        shapes.push({
          left,
          top,
          width: Math.max(...xs) - left,
          height: Math.max(...ys) - top,
          radius: 0,
          colour,
        });
        x = start.x;
        y = start.y;
        points = [];
        break;
      }
      default:
        throw new Error(`path command not read here: ${String(command)}`);
    }
  }
  return shapes;
}

function readMark(svg: string): Mark {
  const viewBox = attribute(svg.slice(0, svg.indexOf(">") + 1), "viewBox")
    .split(/\s+/u)
    .map(Number);
  const side = viewBox[2];
  if (side === undefined || viewBox[3] !== side) {
    throw new Error("the view box is not square");
  }
  const rect = /<rect\b[^>]*>/u.exec(svg)?.[0];
  if (rect === undefined) throw new Error("no tile");
  const tile: Shape = {
    left: 0,
    top: 0,
    width: Number(attribute(rect, "width")),
    height: Number(attribute(rect, "height")),
    radius: Number(attribute(rect, "rx")),
    colour: colourOf(attribute(rect, "fill")),
  };
  const squares = [...svg.matchAll(/<path\b[^>]*>/gu)].flatMap(([path]) =>
    rectsOfPath(attribute(path, "d"), colourOf(attribute(path, "fill"))),
  );
  return { side, tile, squares };
}

/** Whether the point lies inside `shape`, its turned corners included. */
function covers(shape: Shape, x: number, y: number): boolean {
  const right = shape.left + shape.width;
  const bottom = shape.top + shape.height;
  if (x < shape.left || x >= right || y < shape.top || y >= bottom) {
    return false;
  }
  const r = shape.radius;
  if (r === 0) return true;
  const cx = Math.min(Math.max(x, shape.left + r), right - r);
  const cy = Math.min(Math.max(y, shape.top + r), bottom - r);
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
}

/** One picture to draw: its side in pixels, how a pixel maps to the SVG's units, and what is drawn. */
interface Picture {
  readonly side: number;
  /** The SVG unit at a pixel's edge: `(pixel - offset) / scale`. */
  readonly scale: number;
  readonly offsetX: number;
  readonly offsetY: number;
  readonly shapes: readonly Shape[];
  /** The colour under every shape, or null for transparent. */
  readonly ground: Rgb | null;
  /** Samples per pixel along each side; 1 samples its centre alone. */
  readonly samples: number;
  readonly hasAlpha: boolean;
}

/** Each pixel's RGBA, coloured by the share of its samples each shape, front first, covers. */
function draw(picture: Picture): Uint8Array {
  const { side, scale, offsetX, offsetY, shapes, ground, samples } = picture;
  const pixels = new Uint8Array(side * side * 4);
  const front = [...shapes].reverse();
  for (let py = 0; py < side; py++) {
    for (let px = 0; px < side; px++) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let sy = 0; sy < samples; sy++) {
        for (let sx = 0; sx < samples; sx++) {
          const x = (px + (sx + 0.5) / samples - offsetX) / scale;
          const y = (py + (sy + 0.5) / samples - offsetY) / scale;
          const colour =
            front.find((shape) => covers(shape, x, y))?.colour ?? ground;
          if (colour === null) continue;
          r += colour.r;
          g += colour.g;
          b += colour.b;
          a += 1;
        }
      }
      const at = (py * side + px) * 4;
      if (a > 0) {
        pixels[at] = Math.round(r / a);
        pixels[at + 1] = Math.round(g / a);
        pixels[at + 2] = Math.round(b / a);
      }
      pixels[at + 3] = Math.round((a / (samples * samples)) * 255);
    }
  }
  return pixels;
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (const byte of bytes) {
    c = (CRC_TABLE[(c ^ byte) & 0xff] ?? 0) ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Uint8Array): Buffer {
  const typed = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(typed));
  return Buffer.concat([length, typed, crc]);
}

/** A PNG of the square `pixels`, RGBA, or RGB with the alpha dropped when `hasAlpha` is false. */
function encodePng(
  side: number,
  pixels: Uint8Array,
  hasAlpha: boolean,
): Buffer {
  const channels = hasAlpha ? 4 : 3;
  const raw = Buffer.alloc(side * (side * channels + 1));
  for (let y = 0; y < side; y++) {
    const row = y * (side * channels + 1);
    raw[row] = 0;
    for (let x = 0; x < side; x++) {
      const from = (y * side + x) * 4;
      const to = row + 1 + x * channels;
      for (let c = 0; c < channels; c++) raw[to + c] = pixels[from + c] ?? 0;
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(side, 0);
  header.writeUInt32BE(side, 4);
  header[8] = 8;
  header[9] = hasAlpha ? 6 : 2;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", new Uint8Array(0)),
  ]);
}

/** The bounds of every square, in the SVG's units. */
function gridOf(squares: readonly Shape[]) {
  const left = Math.min(...squares.map((s) => s.left));
  const top = Math.min(...squares.map((s) => s.top));
  const right = Math.max(...squares.map((s) => s.left + s.width));
  const bottom = Math.max(...squares.map((s) => s.top + s.height));
  return { left, top, width: right - left, height: bottom - top };
}

/** Android's adaptive icon: the layer is 108 across, its safe zone a centred circle 66 across. */
const SAFE_ZONE = 66 / 108;

function pictures(mark: Mark): Record<string, Picture> {
  const iconSide = 1024;
  const grid = gridOf(mark.squares);
  const diagonal = Math.hypot(grid.width, grid.height);
  const adaptiveScale = Math.floor((iconSide * SAFE_ZONE) / diagonal);
  const faviconSide = 48;
  return {
    "icon.png": {
      side: iconSide,
      scale: iconSide / mark.side,
      offsetX: 0,
      offsetY: 0,
      shapes: mark.squares,
      ground: mark.tile.colour,
      samples: 1,
      hasAlpha: false,
    },
    "adaptive-icon.png": {
      side: iconSide,
      scale: adaptiveScale,
      offsetX:
        (iconSide - grid.width * adaptiveScale) / 2 - grid.left * adaptiveScale,
      offsetY:
        (iconSide - grid.height * adaptiveScale) / 2 - grid.top * adaptiveScale,
      shapes: mark.squares,
      ground: null,
      samples: 1,
      hasAlpha: true,
    },
    "favicon.png": {
      side: faviconSide,
      scale: faviconSide / mark.side,
      offsetX: 0,
      offsetY: 0,
      shapes: [mark.tile, ...mark.squares],
      ground: null,
      samples: 16,
      hasAlpha: true,
    },
  };
}

const mark = readMark(readFileSync(join(BRAND, "near-mark.svg"), "utf8"));
for (const [name, picture] of Object.entries(pictures(mark))) {
  const png = encodePng(picture.side, draw(picture), picture.hasAlpha);
  writeFileSync(join(BRAND, name), png);
  console.log(
    `${name}: ${String(picture.side)} square, scale ${String(picture.scale)}, ${String(png.length)} bytes`,
  );
}
