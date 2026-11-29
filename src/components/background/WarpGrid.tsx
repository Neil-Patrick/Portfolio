"use client";

import { rgba, useCanvasLoop, type Intensity, type Scene, type SceneSetup } from "./useCanvasLoop";

/** Grid square, and the gap between the points each line is drawn through (px). */
const CELL = 64;
const STEP = 16;
/** How fast the grid drifts with scroll (parallax), as a share of the scroll. */
const PARALLAX = 0.3;

/**
 * Warp grid: the site's faint 64px grid, and a gravity well under the pointer.
 * Lines near it bend toward it and brighten toward teal (so teal only shows
 * where you are), with a faint glow under the cursor; when the pointer leaves,
 * they spring back flat. The grid drifts slowly with scroll. Calmer (less pull,
 * fainter lines) on the section pages. Nothing is redrawn while nothing moves.
 */
function createWarpGrid({ palette, intensity, compact }: SceneSetup): Scene {
  const full = intensity === "full";
  const reach = compact ? 120 : 180; // radius of the well
  const pull = full ? 0.35 : 0.22; // share of the way a point moves toward the pointer at the centre
  const lineAlpha = full ? 0.085 : 0.06;
  let w = 0;
  let h = 0;
  // Eased pointer and well strength (0 = flat).
  let ex = -9999;
  let ey = -9999;
  let amp = 0;
  let drawn = "";

  /** Where a grid point ends up, and how strongly it's pulled (0 to 1). */
  const warp = (x: number, y: number): [number, number, number] => {
    if (amp < 0.001) return [x, y, 0];
    const dx = ex - x;
    const dy = ey - y;
    const k = Math.exp(-(dx * dx + dy * dy) / (reach * reach)) * amp;
    return [x + dx * k * pull, y + dy * k * pull, k];
  };

  const draw = (ctx: CanvasRenderingContext2D, offset: number) => {
    ctx.clearRect(0, 0, w, h);
    const lit: [number, number, number, number, number][] = [];

    // One faint grey path for the whole grid; teal segments are collected and drawn over it.
    ctx.beginPath();
    for (let x = 0; x <= w + CELL; x += CELL) {
      let prev = warp(x, -STEP);
      ctx.moveTo(prev[0], prev[1]);
      for (let y = 0; y <= h + STEP; y += STEP) {
        const p = warp(x, y);
        ctx.lineTo(p[0], p[1]);
        if (p[2] > 0.04) lit.push([prev[0], prev[1], p[0], p[1], p[2]]);
        prev = p;
      }
    }
    for (let y = offset - CELL; y <= h + CELL; y += CELL) {
      let prev = warp(-STEP, y);
      ctx.moveTo(prev[0], prev[1]);
      for (let x = 0; x <= w + STEP; x += STEP) {
        const p = warp(x, y);
        ctx.lineTo(p[0], p[1]);
        if (p[2] > 0.04) lit.push([prev[0], prev[1], p[0], p[1], p[2]]);
        prev = p;
      }
    }
    ctx.lineWidth = 1;
    ctx.strokeStyle = rgba(palette.ink, lineAlpha);
    ctx.stroke();

    // Teal over the bent lines, in a few brightness steps (one stroke per step, not per segment).
    const STEPS = 6;
    const buckets: (typeof lit)[] = Array.from({ length: STEPS }, () => []);
    for (const seg of lit) buckets[Math.min(STEPS - 1, Math.floor(seg[4] * STEPS))].push(seg);
    buckets.forEach((segments, i) => {
      if (segments.length === 0) return;
      ctx.strokeStyle = rgba(palette.accent, ((i + 1) / STEPS) * (full ? 0.7 : 0.45));
      ctx.beginPath();
      for (const [x1, y1, x2, y2] of segments) {
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
      }
      ctx.stroke();
    });

    if (amp > 0.01) {
      const glow = ctx.createRadialGradient(ex, ey, 0, ex, ey, reach);
      glow.addColorStop(0, rgba(palette.accent, (full ? 0.07 : 0.045) * amp));
      glow.addColorStop(1, rgba(palette.accent, 0));
      ctx.fillStyle = glow;
      ctx.fillRect(ex - reach, ey - reach, reach * 2, reach * 2);
    }
  };

  return {
    resize(width, height) {
      w = width;
      h = height;
      drawn = "";
    },
    frame(ctx, { dt, pointer }) {
      if (pointer.inside) {
        // Jump to the pointer when the well is flat, then follow it smoothly.
        const ease = amp < 0.01 ? 1 : Math.min(1, dt * 10);
        ex += (pointer.x - ex) * ease;
        ey += (pointer.y - ey) * ease;
      }
      amp += ((pointer.inside ? 1 : 0) - amp) * Math.min(1, dt * 4);
      if (amp < 0.001) amp = 0;
      const offset = -((window.scrollY * PARALLAX) % CELL);
      // Skip the redraw when nothing visible changed (pointer still, well settled, no scroll).
      const state = `${w}x${h} ${offset.toFixed(1)} ${amp.toFixed(3)} ${ex.toFixed(1)},${ey.toFixed(1)}`;
      if (state === drawn) return;
      drawn = state;
      draw(ctx, offset);
    },
    still(ctx) {
      amp = 0;
      draw(ctx, 0);
    },
  };
}

export function WarpGrid({ intensity, reduceMotion }: { intensity: Intensity; reduceMotion: boolean }) {
  const canvas = useCanvasLoop(createWarpGrid, { intensity, reduceMotion });
  return <canvas ref={canvas} className="bg-grid-mask absolute inset-0 size-full" data-bg-canvas="grid" />;
}
