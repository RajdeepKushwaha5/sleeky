/** Class name for each character of a drawing; others are left blank. */
export type Inks = Record<string, string>;

/** Draws rows of characters as square pixels, one SVG unit each. */
export function PixelRows({
  rows,
  inks,
  top = 0,
}: {
  rows: readonly string[];
  inks: Inks;
  top?: number;
}) {
  return rows.flatMap((row, y) =>
    [...row].flatMap((ink, x) =>
      inks[ink]
        ? [
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y + top}
              width={1}
              height={1}
              className={inks[ink]}
            />,
          ]
        : []
    )
  );
}
