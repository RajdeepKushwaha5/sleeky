/**
 * Scroll positions at which a screen is fully in place. Both are equal for a
 * screen that fits the window; a taller one can be read from start to end.
 */
export interface ScreenRange {
  start: number;
  end: number;
}

/** Slack for fractional scroll positions. */
const EDGE = 2;

/**
 * Where a scroll input should land, or null when the browser should simply
 * scroll, as it does inside a screen taller than the window.
 */
export function getPageTarget(
  ranges: readonly ScreenRange[],
  scrollY: number,
  delta: number
): number | null {
  const isInside = ranges.find(
    ({ start, end }) => scrollY > start - EDGE && scrollY < end + EDGE
  );

  if (delta > 0) {
    if (isInside && scrollY < isInside.end - EDGE)
      return scrollY + delta >= isInside.end ? isInside.end : null;
    return ranges.find(({ start }) => start > scrollY + EDGE)?.start ?? null;
  }
  if (isInside && scrollY > isInside.start + EDGE)
    return scrollY + delta <= isInside.start ? isInside.start : null;
  return ranges.findLast(({ end }) => end < scrollY - EDGE)?.end ?? null;
}
