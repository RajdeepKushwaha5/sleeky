"use client";

import { ReactLenis } from "lenis/react";
import { usePathname } from "next/navigation";

/**
 * Eased wheel scrolling for long-form pages. The homepage is excluded: it
 * snaps between screens natively, which scripted scrolling would fight.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <>
      {pathname !== "/" && (
        <ReactLenis
          root
          options={{
            duration: 1.35,
            lerp: 0.065,
            smoothWheel: true,
            wheelMultiplier: 0.85,
          }}
        />
      )}
      {children}
    </>
  );
}
