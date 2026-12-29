"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "motion/react";
import { useRouter } from "next/navigation";
import { startTransition, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { PixelIcon } from "./pixel-icon";

const BUTTON =
  "grid size-11 cursor-pointer place-items-center text-foreground/62 transition-colors hover:text-foreground";

const NAV_IDX_KEY = "__navIdx";
const NAV_MAX_KEY = "__navMaxIdx";

export function ScrollTop({ className }: { className?: string }) {
  const { scrollY } = useScroll();
  const router = useRouter();

  const [showScrollTop, setShowScrollTop] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);

  const indexRef = useRef(0);
  const maxIndexRef = useRef(0);

  useMotionValueEvent(scrollY, "change", (latestValue) => {
    startTransition(() => {
      setShowScrollTop(latestValue >= 400);
    });
  });

  useEffect(() => {
    const updateButtons = () => {
      queueMicrotask(() => {
        startTransition(() => {
          setCanGoBack(indexRef.current > 0);
          setCanGoForward(indexRef.current < maxIndexRef.current);
        });
      });
    };

    // Read or initialize the nav index from history.state
    const state = window.history.state;
    const existingIdx = state?.[NAV_IDX_KEY];

    // Persist max index across refreshes via sessionStorage
    const storedMax = parseInt(sessionStorage.getItem(NAV_MAX_KEY) || "0", 10);

    if (existingIdx !== undefined) {
      indexRef.current = existingIdx;
      maxIndexRef.current = Math.max(storedMax, existingIdx);
    } else {
      // First visit in this session — stamp state with index 0
      indexRef.current = 0;
      maxIndexRef.current = storedMax;
      window.history.replaceState({ ...state, [NAV_IDX_KEY]: 0 }, "");
    }

    sessionStorage.setItem(NAV_MAX_KEY, String(maxIndexRef.current));
    updateButtons();

    // Intercept pushState so every client-side navigation gets an index
    const originalPushState = window.history.pushState.bind(window.history);
    window.history.pushState = function (
      data: unknown,
      unused: string,
      url?: string | URL | null
    ) {
      const newIdx = indexRef.current + 1;
      indexRef.current = newIdx;
      maxIndexRef.current = newIdx; // new nav clears forward stack
      sessionStorage.setItem(NAV_MAX_KEY, String(newIdx));

      const patched =
        data && typeof data === "object"
          ? { ...data, [NAV_IDX_KEY]: newIdx }
          : { [NAV_IDX_KEY]: newIdx };

      originalPushState(patched, unused, url);
      updateButtons();
    };

    // Back / forward detected via popstate
    const onPopState = () => {
      const idx = window.history.state?.[NAV_IDX_KEY];
      if (idx !== undefined) {
        indexRef.current = idx;
        updateButtons();
      }
    };

    window.addEventListener("popstate", onPopState);

    return () => {
      window.history.pushState = originalPushState;
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  return (
    <div
      className={cn(
        /* Above the bottom index on small screens, beside it on large ones. */
        "scroll-controls fixed left-2 z-50 flex items-center bg-background/80",
        "bottom-[calc(4rem+env(safe-area-inset-bottom,0px))]",
        "xl:bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] xl:left-8",
        className
      )}
    >
      {canGoBack && (
        <button
          type="button"
          className={BUTTON}
          onClick={() => router.back()}
          aria-label="Go back"
        >
          <PixelIcon name="arrow" className="rotate-180" />
        </button>
      )}
      {canGoForward && (
        <button
          type="button"
          className={BUTTON}
          onClick={() => router.forward()}
          aria-label="Go forward"
        >
          <PixelIcon name="arrow" />
        </button>
      )}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className={BUTTON}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Scroll to top"
          >
            <PixelIcon name="arrow" className="-rotate-90" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
