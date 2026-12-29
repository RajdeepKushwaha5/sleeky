"use client";

import { useEffect, useRef } from "react";

import type { ScreenId } from "../data/screens";

/**
 * One viewport-sized page of the homepage. When its content outgrows the
 * window (small screens, expanded lists) it is flagged as tall, which lets it
 * scroll freely instead of snapping to its centre.
 */
export function Screen({
  id,
  children,
}: {
  id: ScreenId;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const screen = ref.current;
    if (!screen) return;
    const update = () => {
      screen.toggleAttribute(
        "data-tall",
        screen.offsetHeight > window.innerHeight + 1
      );
    };
    const observer = new ResizeObserver(update);
    observer.observe(screen);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div ref={ref} id={id} className="screen">
      {children}
    </div>
  );
}
