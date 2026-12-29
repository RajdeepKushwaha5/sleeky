export const clamp = (value: number, min = 0, max = 1) =>
  value < min ? min : value > max ? max : value;

export const lerp = (from: number, to: number, t: number) =>
  from + (to - from) * t;

export const smooth = (t: number) => t * t * (3 - 2 * t);

/** Deterministic hash of a lattice point, in [0, 1). */
export function hash(x: number, y = 0, seed = 0) {
  let h =
    Math.imul(x | 0, 0x1f123bb5) ^
    Math.imul(y | 0, 0x5f356495) ^
    Math.imul(seed | 0, 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 15), 0x297a2d39);
  h = Math.imul(h ^ (h >>> 12), 0x9e3779b1);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Smooth value noise, in [0, 1). */
export function noise(x: number, y = 0, seed = 0) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const u = smooth(x - x0);
  const v = smooth(y - y0);
  return lerp(
    lerp(hash(x0, y0, seed), hash(x0 + 1, y0, seed), u),
    lerp(hash(x0, y0 + 1, seed), hash(x0 + 1, y0 + 1, seed), u),
    v
  );
}

const BAYER_4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/**
 * Dither threshold: an ordered 4×4 matrix loosened with grain, so tones read
 * as hand-stippled ink instead of a mechanical grid.
 */
export function threshold(x: number, y: number) {
  const ordered = (BAYER_4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  return ordered * 0.5 + hash(x, y, 77) * 0.5;
}
