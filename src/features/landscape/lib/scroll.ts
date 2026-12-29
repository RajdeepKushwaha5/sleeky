import { clamp, smooth } from "./noise";

/** A section starts morphing its scene in when it is this far down the view. */
const MORPH_START = 0.92;
/** ...and has fully settled by the time it reaches this point. */
const MORPH_END = 0.08;

/**
 * Maps scroll to a continuous scene index: 0 is the opening scene, and each
 * section in `sectionTops` advances it by one as it enters the viewport.
 */
export function getScenePosition(
  scrollY: number,
  sectionTops: readonly number[],
  viewportHeight: number,
  maxScroll: number
) {
  return sectionTops.reduce((position, top) => {
    // Sections near the page end must still settle before scrolling runs out.
    const end = Math.max(
      1,
      Math.min(top - viewportHeight * MORPH_END, maxScroll)
    );
    const start = end - viewportHeight * (MORPH_START - MORPH_END);
    return position + smooth(clamp((scrollY - start) / (end - start)));
  }, 0);
}
