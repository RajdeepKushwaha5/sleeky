import dayjs from "dayjs";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

import type { CommitWeek } from "../../lib/commit-weeks";

/** All sizes are in cells; one cell is a 2px square, like <PixelIcon>. */
const CELL_PX = 2;
const PITCH = 7;
const GROUND = 58;
const HEIGHT = 62;
const CENTER = 3;
const MIN_STEM = 5;
const STEM_RANGE = 45;
const MIN_WEEKS_BETWEEN_MONTHS = 3;

/** S = petal, R = petal shadow. */
const BUD = [".S.", "SRS", ".S."];
const SMALL = [".SSS.", "SSRSS", "SRSRS", ".SSS."];
const BIG = ["..SSS..", ".SRSRS.", "SSSRSSS", "SRSRSRS", ".SSRSS.", "..SSS.."];

type Cell = readonly [x: number, y: number];

const toPath = (cells: readonly Cell[]) =>
  cells.map(([x, y]) => `M${x} ${y}h1v1h-1z`).join("");

const cellsOf = (rows: readonly string[], ink: string, x: number, y: number) =>
  rows.flatMap((row, dy) =>
    [...row].flatMap((char, dx): Cell[] =>
      char === ink ? [[x + dx, y + dy]] : []
    )
  );

function flowerFor({ share, isBest }: CommitWeek) {
  if (isBest) return BIG;
  return share > 0.1 ? SMALL : BUD;
}

function drawPlant(week: CommitWeek, index: number) {
  const { total, share } = week;
  const x = index * PITCH + CENTER;
  if (total === 0) {
    const sprout: Cell[] = [
      [x, GROUND - 1],
      [x - 1, GROUND - 2],
      [x + 1, GROUND - 2],
    ];
    return { stem: toPath(sprout), petals: "", shadow: "" };
  }

  const height = Math.round(MIN_STEM + STEM_RANGE * Math.sqrt(share));
  const lean = index % 2 === 0 ? 1 : -1;
  const isSwaying = height > 12;
  // The middle third of a tall stem steps aside, so it reads as grown.
  const stem = Array.from({ length: height }, (_, up): Cell => {
    const isBent = isSwaying && up > height / 3 && up < (height * 2) / 3;
    return [x + (isBent ? lean : 0), GROUND - 1 - up];
  });
  const leaves = [3, 9, 17, 25]
    .filter((up) => up < height - 6)
    .flatMap((up, order): Cell[] => {
      const side = order % 2 === 0 ? lean : -lean;
      const [stemX, y] = stem[up];
      return [
        [stemX + side, y],
        [stemX + side * 2, y - 1],
      ];
    });

  const flower = flowerFor(week);
  const left = x - Math.floor(flower[0].length / 2);
  const top = GROUND - height - flower.length + 1;
  // Stem cells under the flower would show through its petals.
  const visibleStem = stem.filter(([, y]) => y >= top + flower.length);
  return {
    stem: toPath([...visibleStem, ...leaves]),
    petals: toPath(cellsOf(flower, "S", left, top)),
    shadow: toPath(cellsOf(flower, "R", left, top)),
  };
}

/** Soil that thins out as it goes down. */
function drawSoil(width: number) {
  const cells: Cell[] = [];
  for (let x = 0; x < width; x++) {
    cells.push([x, GROUND]);
    if (x % 2 === 0) cells.push([x, GROUND + 1]);
    if (x % 4 === 1) cells.push([x, GROUND + 2]);
    if (x % 8 === 3) cells.push([x, GROUND + 3]);
  }
  return toPath(cells);
}

function monthLabels(weeks: readonly CommitWeek[]) {
  const starts = weeks.flatMap(({ start }, index) => {
    const month = dayjs(start).format("MMM").toLowerCase();
    const previous = weeks[index - 1];
    const isNew = !previous || !dayjs(previous.start).isSame(start, "month");
    return isNew ? [{ month, index }] : [];
  });
  // A month cut off at either end has no room for its name.
  return starts.filter(
    ({ index }, order) =>
      (starts[order + 1]?.index ?? weeks.length) - index >=
      MIN_WEEKS_BETWEEN_MONTHS
  );
}

function Plant({ week, index }: { week: CommitWeek; index: number }) {
  const { stem, petals, shadow } = drawPlant(week, index);
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <g className="commit-plant">
          <rect
            x={index * PITCH}
            width={PITCH}
            height={HEIGHT}
            fill="transparent"
          />
          <path d={stem} className="fill-foreground/30" />
          <path
            d={petals}
            className={week.isBest ? "fill-[#f0a42b]" : "fill-foreground/50"}
          />
          <path
            d={shadow}
            className={week.isBest ? "fill-[#d4552f]" : "fill-foreground/25"}
          />
        </g>
      </TooltipTrigger>
      <TooltipContent
        sideOffset={0}
        className="rounded-none border border-foreground/[0.1] bg-background px-2.5 py-1.5 shadow-none [&_svg]:invisible"
      >
        <p className="text-sm text-foreground/70">
          {week.total} contribution{week.total !== 1 && "s"}, week of{" "}
          {dayjs(week.start).format("MMM D")}
        </p>
      </TooltipContent>
    </Tooltip>
  );
}

/** A year of commits as a row of marigolds, one per week. */
export function CommitField({
  weeks,
  label,
  className,
}: {
  weeks: readonly CommitWeek[];
  label: string;
  className?: string;
}) {
  const width = weeks.length * PITCH;
  return (
    // Right to left only so that narrow screens open on the latest weeks.
    <div dir="rtl" className={cn("no-scrollbar overflow-x-auto", className)}>
      <div dir="ltr" className="mr-auto" style={{ width: width * CELL_PX }}>
        <svg
          role="img"
          aria-label={label}
          viewBox={`0 0 ${width} ${HEIGHT}`}
          width={width * CELL_PX}
          height={HEIGHT * CELL_PX}
          shapeRendering="crispEdges"
          className="block"
        >
          <path d={drawSoil(width)} className="fill-foreground/20" />
          {weeks.map((week, index) => (
            <Plant key={week.start} week={week} index={index} />
          ))}
        </svg>
        <div aria-hidden className="relative h-5 text-xs text-foreground/50">
          {monthLabels(weeks).map(({ month, index }) => (
            <span
              key={index}
              className="absolute top-0.5"
              style={{ left: index * PITCH * CELL_PX }}
            >
              {month}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
