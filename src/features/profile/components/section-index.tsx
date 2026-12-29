"use client";

import { useEffect, useState } from "react";

import { IndexNav } from "@/components/index-nav";

import { SCREENS } from "../data/screens";

const ITEMS = SCREENS.map(({ id, label }) => ({ href: `#${id}`, label }));

/** Lists the homepage screens and marks the one being read. */
export function SectionIndex() {
  const [active, setActive] = useState(ITEMS[0].href);

  useEffect(() => {
    // A zero-height line across the middle: exactly one screen touches it.
    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries.find((entry) => entry.isIntersecting);
        if (current) setActive(`#${current.target.id}`);
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );
    for (const { id } of SCREENS) {
      const screen = document.getElementById(id);
      if (screen) observer.observe(screen);
    }
    return () => observer.disconnect();
  }, []);

  return <IndexNav label="Page sections" items={ITEMS} active={active} />;
}
