import type { ScreenId } from "@/features/profile/data/screens";

import { hash, lerp, noise } from "./noise";
import { INK, type Pen } from "./pen";
import type { Profile, Scene } from "./types";

type Point = readonly [x: number, y: number];

const CODER = [
  "..##.....",
  "..##.....",
  ".###...g.",
  ".####.g..",
  ".######..",
  "####.....",
];

const hills =
  (base: number, amplitude: number, scale: number, seed: number): Profile =>
  (x) =>
    base +
    (noise(x / scale, 0, seed) - 0.5) * amplitude * 2 +
    (noise(x / (scale / 3.7), 0, seed + 1) - 0.5) * amplitude * 0.5;

const wrap = (value: number, span: number) => ((value % span) + span) % span;

/** Pixel position a given fraction of the way along a polyline. */
function along(path: readonly Point[], progress: number): Point {
  const scaled = Math.min(progress, 0.9999) * (path.length - 1);
  const index = Math.floor(scaled);
  const t = scaled - index;
  return [
    lerp(path[index][0], path[index + 1][0], t),
    lerp(path[index][1], path[index + 1][1], t),
  ];
}

function shrubs(pen: Pen, near: Profile, seed: number, gap = 0.62) {
  for (let x = -520; x < 520; x += 2) {
    if (noise(x / 24, 0, seed) < gap) continue;
    const height = 1 + hash(x, 0, seed) * 4;
    pen.line(
      x,
      near(x) - 1,
      x + hash(x, 1, seed) * 2 - 1,
      near(x) + height,
      INK.mid
    );
  }
}

/* ── 1. Jaipur: Hawa Mahal at dawn, kites overhead ─────────────────── */

const jaipurNear = hills(0, 3, 70, 11);
const jaipurFar = hills(12, 8, 95, 21);

const KITES = [
  { x: -96, y: 35, sway: 9, seed: 1 },
  { x: -58, y: 27, sway: 6, seed: 2 },
  { x: 92, y: 34, sway: 8, seed: 3 },
  { x: 236, y: 30, sway: 10, seed: 4 },
  { x: -262, y: 33, sway: 9, seed: 5 },
];

function hawaMahal(pen: Pen, x: number, y: number) {
  const storeys = [
    { half: 33, height: 7 },
    { half: 33, height: 7 },
    { half: 27, height: 7 },
    { half: 18, height: 6 },
    { half: 9, height: 6 },
  ];
  let base = y;
  storeys.forEach(({ half, height }, level) => {
    for (let row = 0; row < height; row++)
      for (let col = -half; col <= half; col++) {
        const shaded =
          hash(x + col, base + row, 5) < 0.18 + ((col + half) / half) * 0.2;
        pen.dot(x + col, base + row, shaded ? INK.soft : INK.mid);
      }
    for (let col = -half; col <= half; col++)
      pen.dot(x + col, base + height - 1, INK.strong);
    for (let col = -half + 3; col <= half - 3; col += 6) {
      const lit = hash(col, level, 9) > 0.62;
      pen.rect(x + col - 1, base + 1, 3, 3, lit ? INK.glow : INK.void);
      pen.dot(x + col, base + 4, lit ? INK.glow : INK.void);
      pen.dot(x + col - 1, base + 4, INK.strong);
      pen.dot(x + col + 1, base + 4, INK.strong);
    }
    base += height;
    const next = storeys[level + 1]?.half ?? 0;
    for (const side of [-1, 1])
      for (let col = next + 3; col <= half - 2; col += 6)
        pen.dome(x + side * col, base, 2);
  });
  pen.dome(x, base, 4);
  pen.line(x, base + 5, x, base + 8, INK.strong);
}

function fortWall(pen: Pen, from: number, to: number, ground: Profile) {
  for (let x = from; x < to; x++) {
    const top = Math.round(ground(x)) + 4;
    pen.line(x, top - 4, x, top, hash(x, 0, 6) > 0.4 ? INK.soft : INK.faint);
    if (x % 4 < 2) pen.dot(x, top + 1, INK.soft);
  }
  for (let x = from; x <= to; x += 26) {
    const base = ground(x);
    pen.rect(x - 3, base - 1, 7, 9, INK.soft);
    pen.dome(x, base + 8, 3, INK.mid);
  }
}

const jaipur: Scene = {
  far: jaipurFar,
  near: jaipurNear,
  clouds: [
    { y: 36, thickness: 9, density: 0.3 },
    { y: 23, thickness: 8, density: 0.34 },
  ],
  glows: [{ x: 62, y: 17, radius: 46, strength: 0.75 }],
  draw(pen) {
    fortWall(pen, -210, -106, jaipurFar);
    fortWall(pen, 190, 294, jaipurFar);
    for (let y = -9; y <= 9; y++)
      for (let x = -9; x <= 9; x++)
        if (x * x + y * y <= 84) pen.dot(62 + x, 18 + y, INK.glow);
    pen.line(48, 21, 58, 21, INK.void);
    pen.line(63, 15, 74, 15, INK.void);
    hawaMahal(pen, 0, -1);
    shrubs(pen, jaipurNear, 31);
    pen.sprite(-52, jaipurNear(-48), CODER);
  },
  animate(plot, time) {
    for (const { x, y, sway, seed } of KITES) {
      const cx = x + Math.sin(time * 0.5 + seed * 2) * sway;
      const cy = y + Math.sin(time * 0.9 + seed) * 3;
      for (let row = -3; row <= 3; row++)
        for (let col = -3 + Math.abs(row); col <= 3 - Math.abs(row); col++)
          plot(
            cx + col,
            cy + row,
            seed % 2 === 0 && col < 0 ? INK.strong : INK.glow
          );
      for (let i = 1; i <= 9; i++)
        plot(
          cx - i * 0.8 + Math.sin(time * 3 + i * 0.8) * 1.2,
          cy - 3 - i,
          INK.mid
        );
    }
  },
};

/* ── 2. Computational geometry: triangulated mesh mountains ────────── */

const meshNear = hills(-1, 2, 60, 41);
const MESH_STEP = 17;
const MESH_ROWS = 4;

const meshVertex = (col: number, row: number): Point => {
  const x =
    (col + (row % 2) * 0.5) * MESH_STEP + (hash(col, row, 42) - 0.5) * 7;
  if (row === 0) return [x, meshNear(x) - 1];
  const peak = noise(x / 46, 0, 43) * 1.25 - 0.1;
  const reach = Math.max(0.12, peak) * 37;
  return [x, (reach * row) / (MESH_ROWS - 1) + (hash(col, row, 44) - 0.5) * 5];
};

const meshPath = (seed: number): Point[] =>
  Array.from({ length: 15 }, (_, i) =>
    meshVertex(i - 7 + (seed - 2) * 13, Math.abs(((i + seed) % 6) - 3))
  );
const MESH_PATHS = [0, 1, 2, 3, 4].map(meshPath);

const mesh: Scene = {
  far: hills(7, 6, 80, 45),
  near: meshNear,
  clouds: [{ y: 32, thickness: 14, density: 0.22 }],
  glows: [{ x: -70, y: 30, radius: 34, strength: 0.35 }],
  draw(pen) {
    for (let row = 0; row < MESH_ROWS - 1; row++)
      for (let col = -31; col <= 31; col++) {
        const a = meshVertex(col, row);
        const b = meshVertex(col + 1, row);
        const lower = row % 2;
        const c = meshVertex(col + lower, row + 1);
        const d = meshVertex(col + lower - 1, row + 1);
        const ink = row === 0 ? INK.mid : INK.strong;
        pen.line(...a, ...b, row === 0 ? INK.soft : INK.mid);
        pen.line(...a, ...c, ink);
        pen.line(...a, ...d, INK.soft);
        if (row === MESH_ROWS - 2) pen.line(...d, ...c, INK.strong);
      }
    for (let row = 1; row < MESH_ROWS; row++)
      for (let col = -31; col <= 31; col++) {
        const [x, y] = meshVertex(col, row);
        pen.rect(
          x - 1,
          y - 1,
          2,
          2,
          hash(col, row, 46) > 0.8 ? INK.glow : INK.strong
        );
      }
    pen.sprite(26, meshNear(30), CODER);
  },
  animate(plot, time) {
    MESH_PATHS.forEach((path, index) => {
      const head = wrap(time * 0.09 + index * 0.23, 1);
      for (let tail = 0; tail < 9; tail++) {
        const [x, y] = along(path, Math.max(0, head - tail * 0.0045));
        plot(x, y, tail < 4 ? INK.glow : INK.ember);
        if (tail < 2) plot(x + 1, y, INK.glow);
      }
    });
  },
};

/* ── 3. Things shipped: a city that never switches off ─────────────── */

const cityNear = hills(-1, 1, 90, 51);
const TRACK_Y = 7;

interface Tower {
  x: number;
  width: number;
  height: number;
  seed: number;
}

const TOWERS: Tower[] = (() => {
  const towers: Tower[] = [];
  for (let x = -510, seed = 1; x < 510; seed++) {
    const width = 9 + Math.floor(hash(seed, 0, 52) * 11);
    const height = 10 + noise(x / 55, 0, 53) * 30 + hash(seed, 1, 52) * 8;
    towers.push({ x, width, height: Math.min(44, Math.round(height)), seed });
    x += width + 1 + Math.floor(hash(seed, 2, 52) * 6);
  }
  return towers;
})();

const city: Scene = {
  far: hills(15, 7, 38, 54),
  near: cityNear,
  clouds: [{ y: 34, thickness: 12, density: 0.26 }],
  glows: [
    { x: 0, y: 6, radius: 70, strength: 0.4 },
    { x: -230, y: 4, radius: 46, strength: 0.28 },
    { x: 240, y: 4, radius: 46, strength: 0.28 },
  ],
  draw(pen) {
    for (const { x, width, height, seed } of TOWERS) {
      pen.rect(x, 0, width, height, INK.void);
      for (let row = 0; row < height; row++) {
        pen.dot(x, row, INK.strong);
        pen.dot(x + width - 1, row, INK.soft);
        for (let col = 1; col < width - 1; col++)
          if (hash(x + col, row, 55) < 0.16) pen.dot(x + col, row, INK.faint);
      }
      pen.line(x, height, x + width - 1, height, INK.strong);
      for (let row = 11; row < height - 2; row += 4)
        for (let col = 2; col < width - 2; col += 3) {
          const light = hash(x + col, row, seed);
          const ink =
            light > 0.72 ? INK.glow : light > 0.45 ? INK.soft : INK.none;
          if (ink) pen.rect(x + col, row, 1 + (seed % 2), 2, ink);
        }
      if (seed % 4 === 0)
        pen.line(x + width / 2, height, x + width / 2, height + 6, INK.strong);
    }
    pen.rect(-520, TRACK_Y - 1, 1040, 2, INK.mid);
    for (let x = -512; x < 520; x += 22) pen.rect(x, -1, 2, TRACK_Y, INK.mid);
    pen.sprite(-20, cityNear(-16), CODER);
  },
  animate(plot, time, halfWidth) {
    const span = halfWidth * 2 + 160;
    const head = wrap(time * 34, span) - halfWidth - 80;
    for (let car = 0; car < 4; car++)
      for (let col = 0; col < 15; col++)
        for (let row = 0; row < 5; row++) {
          const isWindow = row === 2 || row === 3 ? col % 4 !== 0 : false;
          plot(
            head - car * 16 + col,
            TRACK_Y + 1 + row,
            isWindow ? INK.glow : INK.strong
          );
        }
    for (const { x, width, height, seed } of TOWERS) {
      if (seed % 4 === 0 && wrap(time + seed * 0.3, 1.8) < 0.8)
        plot(x + width / 2, height + 7, INK.glow);
      const flicker = Math.floor(time * 0.6 + seed * 0.37);
      if (hash(seed, flicker, 56) < 0.3 || height < 20) continue;
      const row =
        11 + 4 * Math.floor(hash(seed, flicker, 57) * ((height - 13) / 4));
      plot(x + 2, row, INK.glow);
      plot(x + 2, row + 1, INK.glow);
    }
  },
};

/* ── 4. AI: a neural net for a constellation, over Jantar Mantar ───── */

const nightNear = hills(0, 3, 65, 61);
const NETWORK: Point[][] = [
  [
    [-92, 37],
    [-98, 27],
    [-90, 17],
  ],
  [
    [-52, 41],
    [-46, 32],
    [-55, 23],
    [-48, 14],
  ],
  [
    [-6, 39],
    [2, 30],
    [-5, 21],
  ],
  [
    [38, 34],
    [44, 24],
  ],
];
const NETWORK_OFFSETS = [-250, 20, 300];

const night: Scene = {
  far: hills(8, 6, 85, 62),
  near: nightNear,
  clouds: [{ y: 24, thickness: 20, density: 0.13 }],
  glows: [{ x: -10, y: 28, radius: 58, strength: 0.16 }],
  stars: 0.012,
  draw(pen) {
    for (const offset of NETWORK_OFFSETS) {
      for (let layer = 0; layer < NETWORK.length - 1; layer++)
        for (const [ax, ay] of NETWORK[layer])
          for (const [bx, by] of NETWORK[layer + 1]) {
            pen.line(offset + ax, ay, offset + bx, by, INK.faint);
          }
      for (const [x, y] of NETWORK.flat()) {
        pen.rect(offset + x - 1, y - 1, 3, 3, INK.strong);
        pen.dot(offset + x, y, INK.glow);
      }
    }
    // Samrat Yantra, the giant sundial: a stair-ramp with a quadrant each side.
    for (const x of [56, -190, 262]) {
      const base = nightNear(x) - 1;
      for (let col = 0; col < 34; col++)
        for (let row = 0; row < col * 0.72 + 2; row++) {
          const isEdge = row > col * 0.72;
          const isArch = row < 7 && col > 12 && col % 9 > 4;
          pen.dot(
            x + col,
            base + row,
            isArch
              ? INK.void
              : isEdge
                ? INK.strong
                : hash(col, row, 63) > 0.45
                  ? INK.mid
                  : INK.soft
          );
        }
      pen.dome(x + 32, base + 26, 3);
      for (let i = 0; i <= 20; i++) {
        const angle = (i / 20) * (Math.PI / 2);
        for (const side of [-1, 1])
          pen.dot(
            x + 16 + side * (8 + Math.sin(angle) * 16),
            base + 13 - Math.cos(angle) * 12,
            INK.strong
          );
      }
    }
    shrubs(pen, nightNear, 64, 0.68);
    pen.sprite(26, nightNear(30), CODER);
  },
  animate(plot, time, halfWidth) {
    for (let i = 0; i < 46; i++) {
      const phase = Math.floor(time * 1.6 + hash(i, 0, 65) * 9);
      if (hash(i, phase, 66) < 0.55) continue;
      const x = (hash(i, 1, 65) - 0.5) * 2 * halfWidth;
      plot(x, 18 + hash(i, 2, 65) * 26, i % 5 === 0 ? INK.glow : INK.strong);
    }
    NETWORK_OFFSETS.forEach((offset, network) => {
      for (let i = 0; i < 4; i++) {
        const cycle = time * 0.38 + i * 0.27 + network * 0.4;
        const pass = Math.floor(cycle);
        const path = NETWORK.map(
          (layer, depth) =>
            layer[Math.floor(hash(pass, depth, i + network * 7) * layer.length)]
        );
        for (let tail = 0; tail < 5; tail++) {
          const [x, y] = along(path, Math.max(0, cycle - pass - tail * 0.008));
          plot(offset + x, y, INK.glow);
          if (tail < 2) plot(offset + x, y + 1, INK.glow);
        }
      }
    });
    const flight = wrap(time, 11) / 1.1;
    if (flight < 1)
      for (let i = 0; i < 16; i++)
        plot(
          -120 + flight * 190 - i * 2,
          43 - flight * 16 + i * 0.17,
          i < 5 ? INK.strong : INK.soft
        );
  },
};

/* ── 5. Open source: trees that branch and merge like commit graphs ── */

const forestNear = hills(1, 4, 75, 71);
const TREES = [
  { x: -8, size: 13, seed: 3 },
  { x: -72, size: 9, seed: 5 },
  { x: 66, size: 10, seed: 8 },
  { x: -150, size: 11, seed: 12 },
  { x: 142, size: 8, seed: 14 },
  { x: -224, size: 8, seed: 17 },
  { x: 216, size: 12, seed: 21 },
  { x: -306, size: 12, seed: 23 },
  { x: 300, size: 9, seed: 27 },
  { x: -396, size: 10, seed: 31 },
  { x: 398, size: 12, seed: 34 },
];

type Branch = { path: Point[]; isTip: boolean };

function growTree(
  x: number,
  y: number,
  length: number,
  angle: number,
  seed: number,
  depth: number
): Branch[] {
  const endX = x + Math.cos(angle) * length;
  const endY = y + Math.sin(angle) * length;
  const isTip = depth === 0;
  const branch: Branch = {
    path: [
      [x, y],
      [endX, endY],
    ],
    isTip,
  };
  if (isTip) return [branch];
  const count = hash(seed, 0, 72) > 0.6 ? 3 : 2;
  const children = Array.from({ length: count }, (_, i) =>
    growTree(
      endX,
      endY,
      length * (0.6 + hash(seed, i, 73) * 0.2),
      angle + (i - (count - 1) / 2) * (0.75 + hash(seed, i, 74) * 0.35),
      seed * 3 + i + 1,
      depth - 1
    )
  );
  return [branch, ...children.flat()];
}

const FOREST = TREES.map(({ x, size, seed }) =>
  growTree(
    x,
    forestNear(x) - 1,
    size,
    Math.PI / 2 + (hash(seed, 9, 75) - 0.5) * 0.3,
    seed,
    3
  )
);

const forest: Scene = {
  far: hills(13, 6, 70, 76),
  near: forestNear,
  clouds: [
    { y: 37, thickness: 8, density: 0.3 },
    { y: 21, thickness: 10, density: 0.24 },
  ],
  glows: [{ x: -8, y: 30, radius: 44, strength: 0.4 }],
  draw(pen) {
    FOREST.forEach((branches, tree) => {
      const { seed } = TREES[tree];
      const tips = branches.filter((branch) => branch.isTip);
      tips.forEach(({ path: [, [x, y]] }, i) => {
        if (i % 2 === 0)
          pen.puff(
            Math.round(x),
            Math.round(y),
            5,
            3,
            [INK.mid, INK.soft, INK.faint, INK.none],
            seed + i
          );
      });
      branches.forEach(({ path: [from, to] }, i) => {
        pen.line(...from, ...to, INK.strong);
        if (i === 0) {
          pen.line(from[0] + 1, from[1], to[0] + 1, to[1], INK.mid);
          pen.line(from[0] - 1, from[1], to[0], to[1], INK.strong);
        }
      });
      branches.forEach(({ path: [, [x, y]], isTip }, i) => {
        const merged = hash(seed, i, 77) > 0.55;
        pen.rect(
          x - 1,
          y - 1,
          isTip ? 2 : 3,
          isTip ? 2 : 3,
          merged ? INK.glow : INK.strong
        );
      });
    });
    shrubs(pen, forestNear, 78, 0.5);
    pen.sprite(18, forestNear(22), CODER);
  },
  animate(plot, time) {
    FOREST.forEach((branches, tree) => {
      const { x, seed } = TREES[tree];
      // Commits drifting off the canopy like leaves.
      for (let i = 0; i < 4; i++) {
        const fall = wrap(time * 0.11 + hash(seed, i, 79), 1);
        const drift = Math.sin(time * 1.3 + i * 2 + seed) * 3;
        const leafX = x + (hash(seed, i, 80) - 0.5) * 30 + fall * 16 + drift;
        const leafY = 32 - fall * 32;
        if (leafY > forestNear(leafX))
          plot(leafX, leafY, i % 2 ? INK.glow : INK.mid);
      }
      const active = branches[Math.floor(time * 0.8 + seed) % branches.length];
      const [px, py] = along(active.path, wrap(time * 0.8 + seed, 1));
      plot(px, py, INK.glow);
      plot(px + 1, py, INK.glow);
    });
  },
};

/* ── 6. Say hello: Jal Mahal on the lake, diyas on the water ───────── */

const JAL_MAHAL_HALF = 46;

function jalMahal(pen: Pen) {
  const half = JAL_MAHAL_HALF;
  const storey = (y: number, reach: number, height: number, gap: number) => {
    for (let row = 0; row < height; row++)
      for (let col = -reach; col <= reach; col++)
        pen.dot(
          col,
          y + row,
          hash(col, y + row, 91) < 0.3 ? INK.soft : INK.mid
        );
    pen.line(-reach - 1, y + height, reach + 1, y + height, INK.strong);
    for (let col = -reach + 4; col <= reach - 4; col += gap) {
      pen.rect(col - 1, y + 1, 3, height - 4, INK.glow);
      pen.dot(col, y + height - 3, INK.glow);
    }
  };
  storey(0, half, 8, 7);
  storey(9, half - 6, 7, 8);
  for (const x of [-half + 3, half - 3]) {
    pen.rect(x - 4, 9, 9, 9, INK.mid);
    pen.rect(x - 2, 11, 2, 5, INK.void);
    pen.rect(x + 1, 11, 2, 5, INK.void);
    pen.dome(x, 18, 5);
  }
  for (const x of [-20, 20]) {
    pen.rect(x - 3, 17, 7, 4, INK.mid);
    pen.dome(x, 21, 3);
  }
  pen.rect(-7, 17, 15, 6, INK.mid);
  for (const x of [-4, 0, 4]) pen.rect(x, 18, 2, 4, INK.glow);
  pen.line(-9, 23, 9, 23, INK.strong);
  pen.dome(0, 24, 6);
}

const lake: Scene = {
  far: hills(13, 9, 90, 92),
  near: () => 0,
  water: true,
  clouds: [{ y: 35, thickness: 12, density: 0.24 }],
  glows: [
    { x: 0, y: 8, radius: 60, strength: 0.55 },
    { x: 112, y: 32, radius: 22, strength: 0.4 },
  ],
  stars: 0.004,
  draw(pen) {
    for (let y = -6; y <= 6; y++)
      for (let x = -6; x <= 6; x++)
        if (x * x + y * y <= 40 && (x + 3) ** 2 + (y - 2) ** 2 > 24)
          pen.dot(112 + x, 32 + y, INK.strong);
    jalMahal(pen);
    // Broken reflection of the palace, thinning out with depth.
    for (const { x, y, ink } of pen.pixels()) {
      if (y < 0 || y > 26 || Math.abs(x) > JAL_MAHAL_HALF + 4) continue;
      const isRippled = noise(x / 9, y / 1.6, 93) > 0.42 + y * 0.012;
      if (isRippled && ink !== INK.void)
        pen.dot(x, -1 - y * 0.72, ink === INK.glow ? INK.ember : INK.soft);
    }
    pen.sprite(72, 1, CODER);
    pen.line(66, 1, 84, 1, INK.strong);
    pen.line(68, 0, 82, 0, INK.strong);
  },
  animate(plot, time, halfWidth) {
    const span = halfWidth * 2 + 40;
    for (let i = 0; i < 30; i++) {
      const x =
        wrap(
          hash(i, 0, 94) * span + time * (1.2 + hash(i, 1, 94) * 1.6),
          span
        ) -
        span / 2;
      const y =
        -4 -
        Math.floor(hash(i, 2, 94) * 17) +
        Math.round(Math.sin(time * 1.4 + i) * 0.6);
      if (hash(i, Math.floor(time * 7), 95) > 0.18) plot(x, y + 2, INK.glow);
      plot(x, y + 1, INK.glow);
      for (const col of [-1, 0, 1]) plot(x + col, y, INK.strong);
      plot(x + Math.sin(time * 3 + i), y - 2, INK.ember);
    }
    for (let i = 0; i < 26; i++) {
      const beat = Math.floor(time * 1.8 + i * 0.31);
      const x = (hash(i, beat, 96) - 0.5) * span;
      const y = -2 - Math.floor(hash(i, beat, 97) * 14);
      for (let col = 0; col < 4; col++) plot(x + col, y, INK.soft);
    }
  },
};

/** Scenes in page order. */
export const SCENES: readonly Scene[] = [
  jaipur,
  mesh,
  city,
  night,
  forest,
  lake,
];

/** Scenes that inner pages can show on their own. */
export const PAGE_SCENES = { projects: 2, lost: 3, writing: 4 } as const;

/** Homepage screen that brings in each scene after the opening one. */
export const SCENE_SCREEN_IDS = [
  "work",
  "builds",
  "toolkit",
  "open-source",
  "honors",
] as const satisfies readonly ScreenId[];
