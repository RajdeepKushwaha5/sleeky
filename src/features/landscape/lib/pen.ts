import { hash } from "./noise";

/**
 * Palette slots. Scenes only store slots; colours are resolved per theme when
 * painting, so the artwork itself is theme-agnostic.
 */
export const INK = {
  none: 0,
  strong: 1,
  mid: 2,
  soft: 3,
  faint: 4,
  glow: 5,
  ember: 6,
  /** Opaque gap: hides whatever is behind without drawing anything. */
  void: 7,
} as const;

export interface Pixel {
  x: number;
  y: number;
  ink: number;
}

const GLYPHS: Record<string, number> = {
  "#": INK.strong,
  m: INK.mid,
  s: INK.soft,
  f: INK.faint,
  g: INK.glow,
  e: INK.ember,
  o: INK.void,
};

/**
 * Collects a scene's drawn pixels. `x` runs from the horizontal centre and `y`
 * runs up from the horizon, so artwork is independent of canvas size.
 */
export class Pen {
  private readonly cells = new Map<number, Pixel>();

  dot(x: number, y: number, ink: number) {
    const px = Math.round(x);
    const py = Math.round(y);
    this.cells.set(py * 65536 + px, { x: px, y: py, ink });
  }

  rect(x: number, y: number, width: number, height: number, ink: number) {
    for (let row = 0; row < height; row++)
      for (let col = 0; col < width; col++) this.dot(x + col, y + row, ink);
  }

  line(x0: number, y0: number, x1: number, y1: number, ink: number) {
    const steps = Math.max(
      1,
      Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))
    );
    for (let i = 0; i <= steps; i++)
      this.dot(x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, ink);
  }

  /** Half-dome sitting on `y`, lit from the left. */
  dome(x: number, y: number, radius: number, ink: number = INK.strong) {
    for (let row = 0; row <= radius; row++) {
      const half = Math.sqrt(radius * radius - row * row) * 0.95;
      for (let col = -Math.round(half); col <= Math.round(half); col++)
        this.dot(x + col, y + row, col > half * 0.35 ? INK.mid : ink);
    }
    this.dot(x, y + radius + 1, INK.strong);
  }

  /** Loose stippled mass, used for foliage. */
  puff(
    x: number,
    y: number,
    rx: number,
    ry: number,
    inks: number[],
    seed: number
  ) {
    for (let row = -ry; row <= ry; row++)
      for (let col = -rx; col <= rx; col++) {
        const reach = (col / rx) ** 2 + (row / ry) ** 2;
        if (reach + (hash(x + col, y + row, seed) - 0.5) * 0.7 > 0.9) continue;
        const shade =
          (col / rx - row / ry) * 0.3 + hash(x + col, y + row, seed + 1);
        const slot = Math.floor(
          Math.max(0, Math.min(0.99, shade)) * inks.length
        );
        this.dot(x + col, y + row, inks[slot]);
      }
  }

  /** Text-art sprite whose bottom row rests on `y`. */
  sprite(x: number, y: number, rows: readonly string[]) {
    rows.forEach((row, index) => {
      [...row].forEach((glyph, col) => {
        const ink = GLYPHS[glyph];
        if (ink) this.dot(x + col, y + rows.length - 1 - index, ink);
      });
    });
  }

  pixels(): Pixel[] {
    return [...this.cells.values()];
  }
}
