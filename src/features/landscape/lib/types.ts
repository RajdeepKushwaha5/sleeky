import type { Pen } from "./pen";

export type Plot = (x: number, y: number, ink: number) => void;

/** Terrain height above the horizon, in cells, at a column. */
export type Profile = (x: number) => number;

export interface CloudBand {
  y: number;
  thickness: number;
  density: number;
}

export interface Glow {
  x: number;
  y: number;
  radius: number;
  strength: number;
}

export interface Scene {
  far: Profile;
  near: Profile;
  clouds: CloudBand[];
  glows: Glow[];
  /** Fraction of sky cells holding a star. */
  stars?: number;
  /** Render the foreground as rippling water instead of ground. */
  water?: boolean;
  draw: (pen: Pen) => void;
  animate?: (plot: Plot, time: number, halfWidth: number) => void;
}
