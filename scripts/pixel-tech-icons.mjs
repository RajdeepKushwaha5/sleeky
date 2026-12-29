/**
 * Redraws the tech stack logos as pixel art, matching <PixelIcon>.
 * Run after adding an entry to src/features/profile/data/tech-stack.ts:
 *   node scripts/pixel-tech-icons.mjs
 */
import { mkdir, readFile } from "node:fs/promises";

import sharp from "sharp";

const ICONS = "public/tech-stack-icons";
const GRID = 24;
const OVERSAMPLE = 8;
/** Output pixels per cell, so icons stay crisp on dense screens. */
const SCALE = 4;
const COVERAGE = 0.42;
/** Thin lines need a lower bar to survive. */
const COVERAGE_BY_KEY = {
  aws: 0.25,
  expressjs: 0.2,
  java: 0.2,
  postgresql: 0.25,
  "scikit-learn": 0.28,
};

/** Its mark relies on opacity, which one colour cannot show. */
const drawPnpm = (x, y) => {
  const [col, row] = [Math.floor(x / 8), Math.floor(y / 8)];
  const isGap = x % 8 === 7 || y % 8 === 7;
  return !isGap && !(col === 0 && row > 0);
};

/** The real mark is too fine for this grid, so its name is stacked instead. */
const MYSQL = [
  "##...##.........",
  "###.###.........",
  "#######.##..##..",
  "##.#.##.##..##..",
  "##...##.##..##..",
  "##...##..#####..",
  "............##..",
  "........#####...",
  "................",
  ".####..###..##..",
  "##....##.##.##..",
  "####..##.##.##..",
  "..###.##.##.##..",
  "...##.##.##.##..",
  "####...####.####",
];
const drawMysql = (x, y) => MYSQL[y - 4]?.[x - 4] === "#";

const DRAWN = { mysql: drawMysql, pnpm: drawPnpm };

async function trace(key) {
  const size = GRID * OVERSAMPLE;
  const trimmed = await sharp(`${ICONS}/${key}-dark.svg`, { density: 600 })
    .trim()
    .toBuffer();
  const alpha = await sharp(trimmed)
    .resize(size, size, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .extractChannel("alpha")
    .raw()
    .toBuffer();
  const threshold = COVERAGE_BY_KEY[key] ?? COVERAGE;
  return (x, y) => {
    let sum = 0;
    for (let dy = 0; dy < OVERSAMPLE; dy++)
      for (let dx = 0; dx < OVERSAMPLE; dx++)
        sum += alpha[(y * OVERSAMPLE + dy) * size + x * OVERSAMPLE + dx];
    return sum / 255 / OVERSAMPLE ** 2 > threshold;
  };
}

const source = await readFile(
  "src/features/profile/data/tech-stack.ts",
  "utf8"
);
const keys = [...source.matchAll(/key: "([^"]+)"/g)].map(([, key]) => key);
await mkdir(`${ICONS}/pixel`, { recursive: true });

await Promise.all(
  keys.map(async (key) => {
    const isFilled = DRAWN[key] ?? (await trace(key));
    const pixels = Buffer.alloc(GRID * GRID * 4);
    for (let i = 0; i < GRID * GRID; i++)
      if (isFilled(i % GRID, Math.floor(i / GRID))) pixels[i * 4 + 3] = 255;
    await sharp(pixels, { raw: { width: GRID, height: GRID, channels: 4 } })
      .resize(GRID * SCALE, GRID * SCALE, { kernel: "nearest" })
      .png({ palette: true, colours: 2 })
      .toFile(`${ICONS}/pixel/${key}.png`);
  })
);
console.log(`Drew ${keys.length} icons`);
