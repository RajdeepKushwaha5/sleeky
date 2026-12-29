/**
 * Draws the pixel scenes beside the homepage projects, one PNG per theme.
 *   node scripts/pixel-project-art.mjs
 * To add one: write a scene below, keyed by the project's id, and run it.
 */
import { mkdir } from "node:fs/promises";

import sharp from "sharp";

const OUT = "public/images/projects/pixel";
const W = 72;
const H = 54;
/** Output pixels per cell, so scenes stay crisp on dense screens. */
const SCALE = 4;

/* Inks: Paper, Line on paper, Edge of an object, Grey, Dim, Block, Saffron, Red. */
const THEMES = {
  dark: {
    P: "#ece9e2",
    L: "#141413",
    E: "#ece9e2",
    G: "#8f8d88",
    D: "#55534f",
    B: "#2b2a28",
    S: "#f0a42b",
    R: "#d4552f",
  },
  light: {
    P: "#ffffff",
    L: "#1c1b19",
    E: "#1c1b19",
    G: "#8b8984",
    D: "#bab7b0",
    B: "#3a3936",
    S: "#f0a42b",
    R: "#d4552f",
  },
};

const hash = (x, y, seed) => {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
};

function createLayer() {
  const cells = new Array(W * H).fill(null);
  const get = (x, y) =>
    x >= 0 && y >= 0 && x < W && y < H ? cells[y * W + x] : null;
  const dot = (x, y, ink) => {
    const [cx, cy] = [Math.round(x), Math.round(y)];
    if (cx >= 0 && cy >= 0 && cx < W && cy < H) cells[cy * W + cx] = ink;
  };
  const rect = (x, y, w, h, ink) => {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) dot(x + i, y + j, ink);
  };
  const oval = (cx, cy, rx, ry, ink) => {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) dot(x, y, ink);
  };
  const line = (x0, y0, x1, y1, ink) => {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= steps; i++)
      dot(x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, ink);
  };
  const sprite = (x, y, rows, ink) =>
    rows.forEach((row, j) =>
      [...row].forEach((c, i) => {
        if (c !== "." && c !== " ") dot(x + i, y + j, c === "#" ? ink : c);
      })
    );
  /** Loose cloud of pixels, thinning out towards its rim. */
  const haze = (cx, cy, rx, ry, ink, density, seed) => {
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d < 1 && hash(x, y, seed) < (1 - d) * density) dot(x, y, ink);
      }
  };
  /** Paints an object on top, with a one-pixel edge around it. */
  const stamp = (draw, edge = "E") => {
    const top = createLayer();
    draw(top);
    const near = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const ink = top.get(x, y);
        if (ink) dot(x, y, ink);
        else if (edge && near.some(([i, j]) => top.get(x + i, y + j)))
          dot(x, y, edge);
      }
  };
  return { cells, get, dot, rect, oval, line, sprite, haze, stamp };
}

function ground(art, seed) {
  art.haze(36, 47, 35, 6, "D", 1, seed);
  art.haze(36, 46, 32, 4, "G", 0.7, seed + 1);
  art.haze(38, 48, 26, 4, "S", 0.18, seed + 2);
}

const SCENES = {
  sadak(art) {
    art.haze(30, 22, 29, 21, "D", 0.75, 1);
    art.haze(24, 20, 20, 16, "S", 0.75, 2);
    ground(art, 3);
    art.rect(6, 47, 60, 1, "E");
    for (let x = 10; x < 62; x += 10) art.rect(x, 50, 5, 1, "S");
    art.stamp((o) => {
      // Canopy, posts, windscreen.
      o.rect(17, 19, 24, 1, "S");
      o.rect(15, 20, 28, 1, "S");
      o.rect(14, 21, 30, 3, "S");
      o.rect(14, 24, 31, 1, "R");
      o.rect(14, 25, 30, 9, "L");
      o.rect(14, 25, 4, 9, "B");
      o.rect(28, 25, 2, 9, "B");
      o.line(44, 25, 48, 33, "G");
      o.line(43, 25, 47, 33, "L");
      o.line(42, 28, 45, 33, "L");
      // Driver.
      o.oval(37, 28, 2, 2, "G");
      o.rect(34, 31, 6, 3, "P");
      // Rear, floor, nose. The side stays open.
      o.rect(12, 34, 17, 8, "B");
      o.rect(12, 36, 17, 1, "S");
      o.rect(29, 34, 15, 5, "L");
      o.rect(33, 34, 7, 2, "P");
      o.rect(32, 36, 5, 3, "G");
      o.rect(29, 39, 17, 3, "B");
      o.rect(44, 33, 6, 8, "B");
      o.rect(50, 35, 2, 5, "B");
      o.rect(44, 36, 6, 1, "S");
      o.rect(51, 35, 2, 2, "S");
    });
    for (const [x, y, size] of [
      [20, 43, 4],
      [47, 44, 3],
    ])
      art.stamp((o) => {
        o.oval(x, y, size, size, "L");
        o.oval(x, y, 1, 1, "G");
      });
    art.stamp((o) => {
      o.rect(48, 4, 19, 15, "P");
      o.rect(47, 5, 21, 13, "P");
      o.sprite(48, 19, ["####", "###.", "##..", "#..."], "P");
    });
    art.sprite(
      51,
      7,
      [
        "#############",
        ".####.....#..",
        "#....#....#..",
        ".....#....#..",
        "..#########..",
        ".....#....#..",
        "#....#....#..",
        ".####.....#..",
      ],
      "R"
    );
  },

  pondr(art) {
    art.haze(34, 24, 33, 22, "D", 0.8, 11);
    art.haze(50, 20, 20, 16, "S", 0.45, 12);
    ground(art, 13);
    // Payment card.
    art.stamp((o) => {
      o.rect(8, 21, 38, 24, "P");
      o.rect(8, 25, 38, 5, "L");
      o.rect(12, 33, 7, 5, "S");
      o.rect(12, 35, 7, 1, "R");
      for (const x of [22, 28, 34]) o.rect(x, 35, 4, 1, "G");
      o.rect(12, 41, 14, 1, "G");
      o.oval(37, 40, 2, 2, "R");
      o.oval(40, 40, 2, 2, "S");
    });
    // A pause, in a thought bubble.
    art.stamp((o) => {
      o.oval(52, 10, 11, 8, "P");
      o.oval(44, 11, 6, 5, "P");
      o.oval(60, 12, 6, 5, "P");
    }, "L");
    art.rect(48, 6, 3, 9, "R");
    art.rect(54, 6, 3, 9, "R");
    art.stamp((o) => o.oval(40, 17, 1.5, 1.5, "P"), "L");
    // Savings.
    [46, 42, 38, 34, 30].forEach((y, i) =>
      art.stamp((o) => {
        const x = 57 + (i % 2);
        o.oval(x, y, 7, 2.5, "S");
        o.rect(x - 4, y - 1, 6, 1, "P");
      }, "L")
    );
  },

  "classroom-memory"(art) {
    art.haze(36, 24, 35, 23, "D", 0.8, 21);
    art.haze(52, 14, 20, 14, "S", 0.4, 22);
    ground(art, 23);
    art.stamp((o) => {
      o.line(20, 38, 15, 49, "G");
      o.line(21, 38, 16, 49, "G");
      o.line(51, 38, 56, 49, "G");
      o.line(52, 38, 57, 49, "G");
    });
    art.stamp((o) => {
      o.rect(9, 6, 54, 32, "S");
      o.rect(11, 8, 50, 28, "L");
    });
    const nodes = [
      [18, 14],
      [32, 12],
      [47, 15],
      [25, 25],
      [40, 26],
      [54, 27],
      [17, 31],
    ];
    const edges = [
      [0, 1],
      [1, 2],
      [0, 3],
      [1, 3],
      [1, 4],
      [2, 4],
      [2, 5],
      [3, 6],
      [3, 4],
    ];
    for (const [a, b] of edges) art.line(...nodes[a], ...nodes[b], "G");
    nodes.forEach(([x, y], i) =>
      art.oval(x, y, i === 1 ? 3.2 : 2.2, i === 1 ? 3.2 : 2.2, "PSPPRPP"[i])
    );
    art.rect(28, 38, 7, 1, "P");
    // Books and an apple.
    art.stamp((o) => {
      o.rect(25, 46, 17, 3, "R");
      o.rect(27, 43, 14, 3, "P");
      o.rect(27, 44, 14, 1, "G");
    });
    art.stamp((o) => {
      o.oval(47, 46, 2.6, 2.6, "R");
      o.dot(47, 43, "G");
    });
  },

  treebio(art) {
    art.haze(36, 22, 34, 22, "D", 0.75, 31);
    ground(art, 32);
    art.stamp((o) => {
      o.rect(33, 26, 6, 22, "G");
      o.rect(33, 26, 2, 22, "B");
      o.rect(30, 47, 12, 2, "G");
      o.line(34, 33, 20, 25, "G");
      o.line(34, 34, 20, 26, "G");
      o.line(38, 31, 52, 23, "G");
      o.line(38, 32, 52, 24, "G");
    }, "L");
    // Foliage: lit from the upper right.
    const crowns = [
      [36, 12, 16, 10],
      [21, 19, 13, 8],
      [51, 18, 13, 8],
    ];
    crowns.forEach(([x, y, rx, ry], i) => {
      art.haze(x, y, rx + 2, ry + 2, "G", 1.7, 33 + i);
      art.haze(x + 3, y - 2, rx, ry - 1, "S", 1.1, 36 + i);
      art.haze(x + 5, y - 3, rx - 4, ry - 3, "P", 0.5, 39 + i);
    });
    // Links, growing like fruit.
    const card = (x, y, ink) =>
      art.stamp((o) => {
        o.rect(x, y, 16, 7, "P");
        o.rect(x + 2, y + 2, 3, 3, ink);
        o.rect(x + 7, y + 2, 7, 1, "L");
        o.rect(x + 7, y + 4, 4, 1, "G");
      }, "L");
    card(28, 9, "R");
    card(9, 21, "S");
    card(47, 20, "R");
    for (const [x, y] of [
      [14, 46],
      [54, 45],
      [59, 48],
    ])
      art.dot(x, y, "R");
  },

  metaflow(art) {
    art.haze(36, 24, 35, 23, "D", 0.8, 41);
    art.haze(36, 16, 24, 14, "S", 0.4, 42);
    ground(art, 43);
    // Wires down to each database.
    for (const [x, ink] of [
      [14, "G"],
      [36, "S"],
      [58, "G"],
    ]) {
      art.line(36, 24, 36, 28, "S");
      art.line(36, 28, x, 28, ink);
      art.line(x, 28, x, 34, ink);
    }
    // Control panel.
    art.stamp((o) => {
      o.rect(21, 4, 31, 20, "P");
      o.rect(21, 4, 31, 4, "L");
      o.dot(23, 5, "R");
      o.dot(25, 5, "S");
      o.dot(27, 5, "G");
      [
        [24, 14],
        [29, 11],
        [34, 16],
      ].forEach(([x, y]) => {
        o.rect(x + 1, 10, 1, 11, "G");
        o.rect(x, y, 3, 2, "R");
      });
      o.oval(44, 15, 5, 5, "L");
      o.oval(44, 15, 3.4, 3.4, "P");
      o.line(44, 15, 46, 13, "R");
    });
    const store = (x, y, ink) =>
      art.stamp((o) => {
        o.oval(x, y + 12, 8, 2.6, "P");
        o.rect(x - 8, y, 17, 12, "P");
        o.oval(x, y + 7, 8, 2.6, "L");
        o.oval(x, y + 6, 8, 2.6, "P");
        o.rect(x - 8, y + 3, 17, 3, "P");
        o.oval(x, y, 8, 2.6, ink);
        o.rect(x + 4, y + 5, 2, 1, "R");
        o.rect(x + 4, y + 11, 2, 1, "S");
      }, "L");
    store(14, 35, "G");
    store(36, 35, "S");
    store(58, 35, "G");
  },

  dragonbrain(art) {
    art.haze(34, 24, 34, 23, "D", 0.75, 51);
    // Neurons in the air.
    const nodes = [
      [8, 12],
      [17, 6],
      [15, 20],
      [6, 26],
      [57, 6],
      [65, 13],
      [62, 40],
    ];
    for (const [a, b] of [
      [0, 1],
      [0, 2],
      [1, 2],
      [2, 3],
      [4, 5],
    ])
      art.line(...nodes[a], ...nodes[b], "G");
    nodes.forEach(([x, y], i) => art.oval(x, y, 1.6, 1.6, i % 3 ? "E" : "S"));
    ground(art, 52);
    // Spines, then head and neck.
    art.stamp((o) => {
      for (const [x, y] of [
        [24, 15],
        [22, 21],
        [22, 27],
      ])
        o.sprite(x, y, ["...#", ".###", "####", ".###"], "S");
    }, "L");
    art.stamp((o) => {
      o.rect(27, 20, 13, 18, "G");
      o.oval(35, 18, 9.5, 8, "G");
      o.oval(45, 21, 7.5, 5, "G");
      for (const y of [28, 31, 34]) o.rect(35, y, 5, 2, "S");
      o.oval(38, 16, 3, 3, "P");
      o.rect(39, 15, 2, 3, "L");
      o.dot(50, 19, "L");
      o.rect(42, 23, 10, 1, "L");
      o.dot(41, 22, "L");
      o.dot(47, 24, "P");
      o.dot(44, 24, "P");
    }, "L");
    art.stamp((o) => {
      o.sprite(
        28,
        4,
        ["#....", "##...", "###..", ".###.", ".####", "..###"],
        "P"
      );
      o.sprite(
        36,
        3,
        ["#....", "##...", "###..", ".###.", ".####", "..###"],
        "P"
      );
    }, "L");
    // A small flame.
    art.haze(61, 23, 9, 5, "R", 1.5, 53);
    art.haze(59, 23, 6, 3, "S", 2, 54);
    // Cracked shell.
    art.stamp((o) => {
      o.oval(34, 38, 17, 11, "P");
      for (let x = 0; x < W; x++) {
        const zig = 33 + Math.abs((x % 8) - 4);
        for (let y = 0; y < zig; y++) o.dot(x, y, null);
      }
      for (const [x, y, r] of [
        [24, 42, 2.2],
        [36, 44, 2.6],
        [44, 40, 1.8],
      ])
        o.oval(x, y, r, r - 0.6, "S");
      o.line(30, 37, 32, 41, "G");
      o.line(32, 41, 30, 43, "G");
    });
  },
};

const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

await mkdir(OUT, { recursive: true });
await Promise.all(
  Object.entries(SCENES).flatMap(([id, draw]) => {
    const art = createLayer();
    draw(art);
    return Object.entries(THEMES).map(([theme, inks]) => {
      const pixels = Buffer.alloc(W * H * 4);
      art.cells.forEach((ink, i) => {
        if (ink) pixels.set([...toRgb(inks[ink]), 255], i * 4);
      });
      return sharp(pixels, { raw: { width: W, height: H, channels: 4 } })
        .resize(W * SCALE, H * SCALE, { kernel: "nearest" })
        .png({ palette: true })
        .toFile(`${OUT}/${id}-${theme}.png`);
    });
  })
);
console.log(`Drew ${Object.keys(SCENES).length} scenes`);
