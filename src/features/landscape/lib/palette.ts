import { INK } from "./pen";

const PALETTES: Record<"light" | "dark", Record<number, string>> = {
  dark: {
    [INK.strong]: "#f1f1f3",
    [INK.mid]: "#a3a3ab",
    [INK.soft]: "#66666e",
    [INK.faint]: "#3d3d44",
    [INK.glow]: "#f7b955",
    [INK.ember]: "#9a6a2a",
  },
  light: {
    [INK.strong]: "#1b1b1f",
    [INK.mid]: "#63636b",
    [INK.soft]: "#a0a0a8",
    [INK.faint]: "#cdcdd3",
    [INK.glow]: "#e8940f",
    [INK.ember]: "#f3cd8c",
  },
};

/** Packs #rrggbb for a little-endian RGBA pixel buffer. */
function pack(hex: string) {
  const value = parseInt(hex.slice(1), 16);
  const [r, g, b] = [value >> 16, (value >> 8) & 255, value & 255];
  return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
}

/** Colour of every ink slot, ready to write into an RGBA pixel buffer. */
export function createPalette(theme: "light" | "dark") {
  const colors = new Uint32Array(8);
  for (const [slot, hex] of Object.entries(PALETTES[theme]))
    colors[Number(slot)] = pack(hex);
  return colors;
}
