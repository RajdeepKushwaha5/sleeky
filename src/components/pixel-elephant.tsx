import { type Inks, PixelRows } from "./pixel-art";

/** One character per art pixel: see INKS. The last rows differ per step. */
const BODY = [
  "............####....",
  "..####.....######...",
  ".#oooooo##dddd####..",
  "##oyoyoo##ddddd#e##.",
  "##oooooo##ddddd####.",
  "#.oyoyoo###ddd#####.",
  "#.oooooo####d#w#.##.",
  "..###########.ww.##.",
  "..###########....##.",
];
const STEPS = [
  ["..###.....###....##.", "..###.....###...##..", "..###.....###......."],
  ["..####...####....##.", ".###.##.##.###...##.", ".##...#.#...##...#.."],
];
const INKS: Inks = {
  "#": "elephant-skin",
  d: "elephant-ear",
  o: "elephant-cloth",
  y: "elephant-trim",
  w: "elephant-tusk",
};
const WIDTH = BODY[0].length;
const HEIGHT = BODY.length + STEPS[0].length;

/** Pixel elephant in a saffron cloth, facing right. */
export function PixelElephant() {
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      width={WIDTH * 2}
      height={HEIGHT * 2}
      shapeRendering="crispEdges"
      aria-hidden
    >
      <g className="elephant-body">
        <PixelRows rows={BODY} inks={INKS} />
      </g>
      {STEPS.map((rows, step) => (
        <g key={step} className="elephant-legs">
          <PixelRows rows={rows} inks={INKS} top={BODY.length} />
        </g>
      ))}
    </svg>
  );
}
