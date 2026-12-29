import { hash } from "./noise";
import { INK } from "./pen";

/** Reach of the pointer, in art pixels. */
const RADIUS = 15;
const PUSH = 11;

/** Blows the art away from a point, in place. `strength` runs from 0 to 1. */
export function scatter(
  frame: Uint8Array,
  width: number,
  height: number,
  centre: { x: number; y: number },
  strength: number
) {
  const moved: { cell: number; ink: number }[] = [];
  const top = Math.max(0, Math.floor(centre.y - RADIUS));
  const bottom = Math.min(height - 1, Math.ceil(centre.y + RADIUS));
  const left = Math.max(0, Math.floor(centre.x - RADIUS));
  const right = Math.min(width - 1, Math.ceil(centre.x + RADIUS));

  for (let row = top; row <= bottom; row++) {
    for (let col = left; col <= right; col++) {
      const cell = row * width + col;
      const ink = frame[cell];
      const dx = col - centre.x;
      const dy = row - centre.y;
      const distance = Math.hypot(dx, dy) || 1;
      if (ink === INK.none || distance > RADIUS) continue;

      const push =
        (1 - distance / RADIUS) * PUSH * strength * (0.5 + hash(col, row, 21));
      const toCol = Math.round(col + (dx / distance) * push);
      const toRow = Math.round(row + (dy / distance) * push);
      frame[cell] = INK.none;
      if (toCol >= 0 && toCol < width && toRow >= 0 && toRow < height)
        moved.push({ cell: toRow * width + toCol, ink });
    }
  }
  for (const { cell, ink } of moved) frame[cell] = ink;
}
