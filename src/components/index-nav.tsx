"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { PixelElephant } from "./pixel-elephant";

const WALK_MS_PER_PX = 6;
const WALK_MIN_MS = 350;
const WALK_MAX_MS = 1100;

interface IndexNavProps {
  label: string;
  items: readonly { href: string; label: string }[];
  /** The href of the item being viewed. */
  active?: string;
}

/**
 * Row of links along the bottom of the window. An elephant stands on the
 * active one and walks across when it changes. Where the row is wider than the
 * window it scrolls sideways to keep that item centred.
 */
export function IndexNav({ label, items, active }: IndexNavProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const walkerRef = useRef<HTMLLIElement>(null);
  const positionRef = useRef<number | null>(null);

  useEffect(() => {
    const list = listRef.current;
    const walker = walkerRef.current;
    if (!list || !walker) return;

    const place = (isWalk: boolean) => {
      const link = list.querySelector<HTMLElement>("[aria-current]");
      const item = link?.parentElement;
      walker.hidden = !item;
      if (!link || !item) return;

      const x = link.offsetLeft + link.offsetWidth / 2;
      const distance = x - (positionRef.current ?? x);
      if (isWalk && distance === 0 && positionRef.current !== null) return;
      const duration = isWalk
        ? Math.min(
            WALK_MAX_MS,
            Math.max(WALK_MIN_MS, Math.abs(distance) * WALK_MS_PER_PX)
          )
        : 0;
      if (isWalk && distance !== 0)
        walker.dataset.facing = distance > 0 ? "right" : "left";
      walker.toggleAttribute("data-walking", isWalk && distance !== 0);
      walker.style.transitionDuration = `${duration}ms`;
      walker.style.transform = `translateX(${x}px)`;
      positionRef.current = x;

      // Not scrollIntoView: that could also move the page and break snapping.
      list.scrollTo({
        left: x - list.clientWidth / 2,
        behavior: isWalk ? "smooth" : "instant",
      });
    };

    place(true);
    // Fonts and window size move the labels; follow without walking.
    const observer = new ResizeObserver(() => {
      const link = list.querySelector<HTMLElement>("[aria-current]");
      const x = link ? link.offsetLeft + link.offsetWidth / 2 : null;
      if (x !== positionRef.current) place(false);
    });
    observer.observe(list);
    for (const item of list.children) observer.observe(item);
    return () => observer.disconnect();
  }, [active]);

  return (
    <nav aria-label={label} className="section-index">
      <ul ref={listRef} className="no-scrollbar">
        {items.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              data-label={label}
              aria-current={href === active || undefined}
            >
              {label}
            </Link>
          </li>
        ))}
        <li
          ref={walkerRef}
          aria-hidden
          className="index-walker"
          onTransitionEnd={(event) => {
            if (event.target === event.currentTarget)
              event.currentTarget.removeAttribute("data-walking");
          }}
        >
          <PixelElephant />
        </li>
      </ul>
    </nav>
  );
}
