"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef } from "react";

import { createPalette } from "../lib/palette";
import { createLandscape, type Gust, type Landscape } from "../lib/renderer";
import { PAGE_SCENES, SCENE_SCREEN_IDS } from "../lib/scenes";
import { getScenePosition } from "../lib/scroll";

/** Size of one art pixel, in CSS pixels. */
const CELL = 2;
/** Share of the strip above the horizon; the ground dissolves below it. */
const HORIZON = 2 / 3;
const AMBIENT_FRAME_MS = 70;
const MORPH_FRAME_MS = 24;
/** Fraction of the remaining distance covered per morph frame. */
const FOLLOW = 0.22;
const SETTLED = 0.002;
/** The art settles back once the pointer has rested this long. */
const GUST_MS = 260;
const GUST_FOLLOW = 0.2;

function startLandscape(
  canvas: HTMLCanvasElement,
  theme: "light" | "dark",
  stillScene?: number
) {
  const strip = canvas.parentElement;
  const context = canvas.getContext("2d");
  if (!strip || !context) return;

  const palette = createPalette(theme);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let landscape: Landscape | null = null;
  let image: ImageData | null = null;
  let sectionTops: number[] = [];
  let maxScroll = 0;
  let position: number | null = null;
  let lastPaint = 0;
  let request = 0;
  let isVisible = true;
  const gust: Gust = { x: 0, y: 0, strength: 0 };
  let gustUntil = 0;

  const measure = () => {
    sectionTops = SCENE_SCREEN_IDS.flatMap((id) => {
      const section = document.getElementById(id);
      return section
        ? [section.getBoundingClientRect().top + window.scrollY]
        : [];
    });
    maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  };

  const resize = () => {
    measure();
    const width = Math.ceil(strip.clientWidth / CELL / 2) * 2;
    const height = Math.ceil(strip.clientHeight / CELL);
    if (
      !width ||
      !height ||
      (width === canvas.width && height === canvas.height && landscape)
    )
      return;
    canvas.width = width;
    canvas.height = height;
    canvas.style.width = `${width * CELL}px`;
    canvas.style.height = `${height * CELL}px`;
    landscape = createLandscape(width, height, Math.round(height * HORIZON));
    image = context.createImageData(width, height);
    lastPaint = 0;
    position = null;
  };

  const paint = (at: number, time: number) => {
    if (!landscape || !image) return;
    const cells = landscape.render(at, time, gust);
    const pixels = new Uint32Array(image.data.buffer);
    for (let i = 0; i < cells.length; i++) pixels[i] = palette[cells[i]];
    context.putImageData(image, 0, 0);
    canvas.dataset.ready = "";
  };

  const tick = (now: number) => {
    request = 0;
    if (document.hidden || !isVisible) return;
    const target =
      stillScene ??
      getScenePosition(
        window.scrollY,
        sectionTops,
        window.innerHeight,
        maxScroll
      );

    if (reducedMotion.matches) {
      // No morphing or ambient movement: cut to whichever scene is nearest.
      const nearest = Math.round(target);
      if (nearest !== position) paint(nearest, 0);
      position = nearest;
      return;
    }

    position ??= target;
    const isMorphing = Math.abs(target - position) > SETTLED;
    const isGusting = now < gustUntil || gust.strength > 0;
    if (
      now - lastPaint >=
      (isMorphing || isGusting ? MORPH_FRAME_MS : AMBIENT_FRAME_MS)
    ) {
      const pull = now < gustUntil ? 1 : 0;
      gust.strength += (pull - gust.strength) * GUST_FOLLOW;
      if (!pull && gust.strength < 0.02) gust.strength = 0;
      position = isMorphing ? position + (target - position) * FOLLOW : target;
      paint(position, now / 1000);
      lastPaint = now;
    }
    schedule();
  };

  const schedule = () => {
    request ||= requestAnimationFrame(tick);
  };

  const refresh = () => {
    resize();
    schedule();
  };

  const restart = () => {
    position = null;
    schedule();
  };

  const onPointerMove = (event: PointerEvent) => {
    const bounds = canvas.getBoundingClientRect();
    if (event.clientY > bounds.bottom || reducedMotion.matches) return;
    gust.x = (event.clientX - bounds.left) / CELL;
    gust.y = (event.clientY - bounds.top) / CELL;
    gustUntil = performance.now() + GUST_MS;
  };

  // Observes the page too, since late content moves the section anchors.
  const observer = new ResizeObserver(refresh);
  observer.observe(strip);
  observer.observe(document.body);
  const visibility = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    schedule();
  });
  visibility.observe(strip);
  window.addEventListener("resize", refresh);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("scroll", schedule, { passive: true });
  document.addEventListener("visibilitychange", schedule);
  reducedMotion.addEventListener("change", restart);

  return () => {
    cancelAnimationFrame(request);
    observer.disconnect();
    visibility.disconnect();
    window.removeEventListener("resize", refresh);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("scroll", schedule);
    document.removeEventListener("visibilitychange", schedule);
    reducedMotion.removeEventListener("change", restart);
  };
}

/**
 * Pinned strip of dithered pixel art that morphs between scenes as the page's
 * sections scroll past. With `scene`, a single scene that scrolls away with the
 * page instead. Purely decorative.
 */
export function PixelLandscape({
  scene,
}: {
  scene?: keyof typeof PAGE_SCENES;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (!canvasRef.current) return;
    return startLandscape(
      canvasRef.current,
      resolvedTheme === "light" ? "light" : "dark",
      scene && PAGE_SCENES[scene]
    );
  }, [resolvedTheme, scene]);

  return (
    <div aria-hidden className={scene ? "page-art" : "pixel-landscape"}>
      <canvas ref={canvasRef} />
    </div>
  );
}
