"use client";

import { useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { WarpGrid } from "./WarpGrid";
import type { Intensity } from "./useCanvasLoop";

/**
 * The site's one background, behind every page (rendered once in the root
 * layout): the warp grid (see WarpGrid), a faint grid that bends toward the
 * pointer, and a vignette. Full on Home, calmer on the section pages so text
 * stays easy to read. The layer never takes pointer events (the scene listens
 * on the window), pauses while the tab is hidden, and under reduced motion
 * draws one still picture.
 */
export function PageBackground() {
  const reduceMotion = Boolean(useReducedMotion());
  const pathname = usePathname();
  const intensity: Intensity = pathname === "/" ? "full" : "calm";

  return (
    <div aria-hidden data-bg="grid" data-intensity={intensity} className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <WarpGrid key={intensity} intensity={intensity} reduceMotion={reduceMotion} />
      <div className="bg-vignette absolute inset-0" />
    </div>
  );
}
