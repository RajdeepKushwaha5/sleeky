"use client";

import { useEffect } from "react";

import { getPageTarget, type ScreenRange } from "../lib/paging";

/** Input is ignored this long after a turn, while the page glides. */
const TURN_MS = 650;
/** A gap this long between wheel events means a new gesture. */
const GESTURE_GAP_MS = 140;
/** Trackpad momentum fades out below this; it must not turn a page. */
const MIN_DELTA = 8;
const LINE_PX = 40;
/** Elements that use the arrow and space keys, or the wheel, themselves. */
const OWNS_KEYS =
  "input, textarea, select, button, summary, [contenteditable], [role=dialog], [role=tab]";
const OWNS_WHEEL = "[role=dialog], [data-lenis-prevent]";

const KEYS: Record<string, "line" | "page"> = {
  ArrowDown: "line",
  ArrowUp: "line",
  PageDown: "page",
  PageUp: "page",
  " ": "page",
};

function getRanges(): ScreenRange[] {
  const view = window.innerHeight;
  const max = document.documentElement.scrollHeight - view;
  const screens = [...document.querySelectorAll<HTMLElement>(".screen")];
  const ranges = screens.map((screen) => {
    const start = Math.round(screen.getBoundingClientRect().top + scrollY);
    return { start, end: start + Math.max(0, screen.offsetHeight - view) };
  });
  return [...ranges, { start: max, end: max }];
}

/** An empty message box should not trap the wheel; a full one should scroll. */
function ownsWheel(target: Element) {
  const field = target.closest("textarea");
  return (
    !!target.closest(OWNS_WHEEL) ||
    (!!field && field.scrollHeight > field.clientHeight + 1)
  );
}

const isPaged = () =>
  getComputedStyle(document.documentElement).scrollSnapType !== "none";

/**
 * Turns exactly one screen per wheel notch or key press. Left to itself, the
 * browser snaps small notches straight back to where they started.
 */
export function ScreenPaging() {
  useEffect(() => {
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let turnedAt = -Infinity;
    let lastWheelAt = -Infinity;
    let lastSize = 0;

    /** Returns whether the input was handled here. */
    const turn = (delta: number) => {
      const target = getPageTarget(getRanges(), scrollY, delta);
      if (target === null) return false;
      turnedAt = performance.now();
      scrollTo({
        top: target,
        behavior: reducedMotion.matches ? "instant" : "smooth",
      });
      return true;
    };

    const onWheel = (event: WheelEvent) => {
      const isVertical = Math.abs(event.deltaY) > Math.abs(event.deltaX);
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        event.shiftKey ||
        !isVertical ||
        ownsWheel(event.target as Element) ||
        !isPaged()
      )
        return;

      const now = performance.now();
      const delta =
        event.deltaMode === WheelEvent.DOM_DELTA_PIXEL
          ? event.deltaY
          : event.deltaY * LINE_PX;
      const size = Math.abs(delta);
      // Momentum only ever shrinks; a steady or growing delta is deliberate.
      const isMomentum = now - lastWheelAt < GESTURE_GAP_MS && size < lastSize;
      lastWheelAt = now;
      lastSize = size;

      if (now - turnedAt < TURN_MS) {
        event.preventDefault();
        return;
      }
      const target = getPageTarget(getRanges(), scrollY, delta);
      if (target === null) return;
      event.preventDefault();
      if (!isMomentum && size >= MIN_DELTA) turn(delta);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const kind = KEYS[event.key];
      if (
        !kind ||
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        (event.target as Element).closest?.(OWNS_KEYS) ||
        !isPaged()
      )
        return;
      const isUp =
        event.key === "ArrowUp" ||
        event.key === "PageUp" ||
        (event.key === " " && event.shiftKey);
      const size = kind === "line" ? LINE_PX : innerHeight * 0.9;
      const isTurning = performance.now() - turnedAt < TURN_MS;
      if (isTurning || turn(isUp ? -size : size)) event.preventDefault();
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return null;
}
