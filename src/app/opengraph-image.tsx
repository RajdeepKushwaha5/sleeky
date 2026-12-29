import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";
import sharp from "sharp";

import { createPalette } from "@/features/landscape/lib/palette";
import { createLandscape } from "@/features/landscape/lib/renderer";
import { USER } from "@/features/profile/data/user";

export const alt = `${USER.displayName} · ${USER.jobTitle}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Chunkier than on the site, so the art survives chat-sized thumbnails. */
const CELL = 5;
const ART_ROWS = 84;
const ROWS_BELOW_HORIZON = 24;
/** Moment of the opening scene at which the kites are well spread out. */
const SCENE_TIME = 2;

async function renderArt() {
  const columns = size.width / CELL;
  const palette = createPalette("dark");
  const cells = createLandscape(
    columns,
    ART_ROWS,
    ART_ROWS - ROWS_BELOW_HORIZON
  ).render(0, SCENE_TIME);
  const pixels = Uint32Array.from(cells, (ink) => palette[ink]);

  const png = await sharp(Buffer.from(pixels.buffer), {
    raw: { width: columns, height: ART_ROWS, channels: 4 },
  })
    .resize(size.width, ART_ROWS * CELL, { kernel: "nearest" })
    .png()
    .toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
}

const readFont = (file: string) =>
  readFile(join(process.cwd(), "src/assets/fonts", file));

export default async function Image() {
  const [art, heading, mono] = await Promise.all([
    renderArt(),
    readFont("Fraunces-SemiBold.ttf"),
    readFont("IBMPlexMono-Medium.ttf"),
  ]);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        padding: "52px 64px",
        background: "#000000",
        color: "#f1f1f3",
        fontFamily: "Plex",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={art}
        width={size.width}
        height={ART_ROWS * CELL}
        style={{ position: "absolute", left: 0, bottom: 0 }}
        alt=""
      />
      <div
        style={{
          display: "flex",
          fontFamily: "Fraunces",
          fontSize: 124,
          lineHeight: 1,
          letterSpacing: "-0.02em",
        }}
      >
        {USER.displayName}
      </div>
      <div
        style={{
          display: "flex",
          marginTop: 26,
          fontSize: 27,
          color: "#c4c4ca",
        }}
      >
        {USER.jobTitle}
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Fraunces", data: heading, weight: 600 },
        { name: "Plex", data: mono, weight: 500 },
      ],
    }
  );
}
