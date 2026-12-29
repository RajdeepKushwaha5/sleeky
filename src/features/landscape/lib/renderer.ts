import { clamp, hash, lerp, noise, smooth, threshold } from "./noise";
import { INK, Pen, type Pixel } from "./pen";
import { scatter } from "./scatter";
import { SCENES } from "./scenes";
import type { Scene } from "./types";

/** Share of a morph that a single pixel spends in flight. */
const FLIGHT = 0.5;
/** Scene details only animate once a scene has mostly settled. */
const ANIMATE_ABOVE = 0.6;

interface Backdrop {
  cells: Uint8Array;
  near: Int16Array;
}

interface Flight {
  from: Pixel;
  to: Pixel;
  delay: number;
  arc: number;
}

/** Where the pointer disturbs the art, in art pixels. */
export interface Gust {
  x: number;
  y: number;
  strength: number;
}

export interface Landscape {
  /** Draws a frame; the returned buffer (palette slots) is reused each call. */
  render: (position: number, time: number, gust?: Gust) => Uint8Array;
}

export function createLandscape(
  width: number,
  height: number,
  horizon: number
): Landscape {
  const half = width >> 1;
  /** Rows over which the foreground breaks up into the page. */
  const dissolveRows = height - horizon + 2;
  const frame = new Uint8Array(width * height);
  const grain = Float32Array.from({ length: width * height }, (_, i) =>
    threshold(i % width, (i / width) | 0)
  );

  const backdrops: Backdrop[] = [];
  const sprites: Pixel[][] = [];
  const flights: Flight[][] = [];

  const getBackdrop = (i: number) =>
    (backdrops[i] ??= paintBackdrop(SCENES[i]));
  const getSprites = (i: number) =>
    (sprites[i] ??= collectPixels(SCENES[i], half));
  const getFlights = (i: number) =>
    (flights[i] ??= pairPixels(getSprites(i), getSprites(i + 1), half));

  function paintBackdrop(scene: Scene): Backdrop {
    const cells = new Uint8Array(width * height);
    const near = new Int16Array(width);
    for (let col = 0; col < width; col++) {
      const x = col - half;
      near[col] = Math.round(scene.near(x));
      const far = Math.round(scene.far(x));
      for (let row = 0; row < height; row++) {
        const y = horizon - row;
        const cell = row * width + col;
        const depth = near[col] - y;
        if (depth >= 0)
          cells[cell] = scene.water
            ? waterInk(scene, x, depth, grain[cell], dissolveRows)
            : groundInk(x, depth, grain[cell], dissolveRows);
        else if (y <= far) cells[cell] = farInk(x, far - y, grain[cell]);
        else cells[cell] = skyInk(scene, x, y, grain[cell]);
      }
    }
    return { cells, near };
  }

  function drawBackdrop(index: number, mix: number, time: number) {
    const a = getBackdrop(index);
    const b = mix > 0 ? getBackdrop(index + 1) : a;
    const isWaterA = SCENES[index].water;
    const isWaterB = mix > 0 && SCENES[index + 1].water;
    for (let col = 0; col < width; col++) {
      // The change sweeps outwards from the centre of the page.
      const local = smooth(
        clamp(mix * 1.6 - (Math.abs(col - half) / half) * 0.6)
      );
      const near = lerp(a.near[col], b.near[col], local);
      const liftA = Math.round(near - a.near[col]);
      const liftB = Math.round(near - b.near[col]);
      for (let row = 0; row < height; row++) {
        const cell = row * width + col;
        const useB = local > 0 && hash(col, row, 5) < local;
        const source = useB ? b : a;
        const sourceRow = clamp(row + (useB ? liftB : liftA), 0, height - 1);
        const ripples = (useB ? isWaterB : isWaterA) && row > horizon;
        const sourceCol = ripples
          ? clamp(
              col + Math.round(Math.sin(time * 1.5 + row * 0.9) * 1.4),
              0,
              width - 1
            )
          : col;
        frame[cell] = source.cells[sourceRow * width + sourceCol];
      }
    }
  }

  const set = (x: number, y: number, ink: number) => {
    const col = Math.round(x) + half;
    const row = horizon - Math.round(y);
    if (col < 0 || col >= width || row < 0 || row >= height) return;
    frame[row * width + col] = ink === INK.void ? INK.none : ink;
  };

  function drawFlights(index: number, mix: number) {
    for (const { from, to, delay, arc } of getFlights(index)) {
      const t = clamp((mix - delay) / FLIGHT);
      const eased = smooth(t);
      const lift = Math.sin(Math.PI * t) * arc;
      set(
        lerp(from.x, to.x, eased) + lift * 0.6,
        lerp(from.y, to.y, eased) + lift,
        t < 0.5 ? from.ink : to.ink
      );
    }
  }

  function animateScene(index: number, weight: number, time: number) {
    const visibility = (weight - ANIMATE_ABOVE) / (1 - ANIMATE_ABOVE);
    if (visibility <= 0) return;
    SCENES[index].animate?.(
      (x, y, ink) => {
        if (
          visibility >= 1 ||
          hash(Math.round(x), Math.round(y), 8) < visibility
        )
          set(x, y, ink);
      },
      time,
      half
    );
  }

  return {
    render(position, time, gust) {
      const index = Math.min(Math.floor(position), SCENES.length - 1);
      const mix = index === SCENES.length - 1 ? 0 : position - index;
      drawBackdrop(index, mix, time);
      if (mix > 0) {
        drawFlights(index, mix);
        animateScene(index + 1, mix, time);
      } else {
        for (const { x, y, ink } of getSprites(index)) set(x, y, ink);
      }
      animateScene(index, 1 - mix, time);
      if (gust && gust.strength > 0)
        scatter(frame, width, height, gust, gust.strength);
      return frame;
    },
  };
}

function skyInk(scene: Scene, x: number, y: number, grain: number) {
  for (const { x: gx, y: gy, radius, strength } of scene.glows) {
    const distance = Math.hypot((x - gx) / 1.5, y - gy) / radius;
    if (distance < 1 && grain < (1 - distance) ** 1.7 * strength)
      return distance < 0.45 ? INK.glow : INK.ember;
  }
  if (scene.stars && hash(x, y, 14) < scene.stars) return INK.strong;
  for (const { y: centre, thickness, density } of scene.clouds) {
    const drift = (noise(x / 60, 0, centre) - 0.5) * 12;
    const distance = Math.abs(y - centre - drift) / (thickness / 2);
    const body = noise(x / 34, y / 5, centre + 1);
    if (distance < 1 && grain < (1 - distance) * density * body * 2.4)
      return INK.soft;
  }
  return INK.none;
}

function farInk(x: number, depth: number, grain: number) {
  if (depth === 0) return grain < 0.75 ? INK.mid : INK.soft;
  const tone = 0.5 - depth * 0.018 + (noise(x / 12, depth / 4, 15) - 0.5) * 0.3;
  return grain < tone ? (grain < tone * 0.4 ? INK.soft : INK.faint) : INK.none;
}

function groundInk(
  x: number,
  depth: number,
  grain: number,
  dissolveRows: number
) {
  const patch = noise((x + depth) / 13, depth / 5, 16);
  const tone =
    Math.max(0, 1 - depth / dissolveRows) ** 1.6 * (0.35 + patch * 0.7);
  if (grain >= tone) return INK.none;
  return patch > 0.8 ? INK.strong : patch > 0.45 ? INK.mid : INK.soft;
}

function waterInk(
  scene: Scene,
  x: number,
  depth: number,
  grain: number,
  dissolveRows: number
) {
  const fade = 1 - depth / dissolveRows;
  if (fade <= 0) return INK.none;
  const streak = noise(x / 16, depth * 0.9, 17);
  for (const { x: gx, radius, strength } of scene.glows) {
    const distance = Math.abs(x - gx) / (radius * (0.7 + depth * 0.02));
    if (distance < 1 && grain < (1 - distance) * strength * fade * streak * 1.3)
      return INK.ember;
  }
  if (grain > fade * streak * 0.75) return INK.none;
  return streak > 0.6 ? INK.mid : INK.soft;
}

function collectPixels(scene: Scene, half: number) {
  const pen = new Pen();
  scene.draw(pen);
  return pen
    .pixels()
    .filter(({ x }) => Math.abs(x) <= half)
    .sort((a, b) => a.x - b.x || a.y - b.y);
}

/**
 * Pairs every pixel of one scene with one in the next. Both lists are sorted
 * by column, so matching by rank keeps each flight short; the longer list
 * decides the count, so neither drawing is left with holes.
 */
function pairPixels(from: Pixel[], to: Pixel[], half: number): Flight[] {
  const count = Math.max(from.length, to.length);
  return Array.from({ length: count }, (_, i) => {
    const a = from[Math.floor((i * from.length) / count)];
    const b = to[Math.floor((i * to.length) / count)];
    const spread = Math.min(1, Math.abs(a.x + b.x) / 2 / half);
    return {
      from: a,
      to: b,
      delay: spread * 0.35 + hash(i, 0, 18) * (1 - FLIGHT - 0.35),
      arc: (hash(i, 1, 18) - 0.3) * 16,
    };
  });
}
