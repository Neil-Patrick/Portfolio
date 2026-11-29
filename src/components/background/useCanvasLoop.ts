"use client";

import { useEffect, useRef } from "react";

export type Intensity = "full" | "calm";
export type RGB = [number, number, number];

/** The site's colours, read from the design tokens once the page has loaded. */
export type Palette = { accent: RGB; ink: RGB; canvas: RGB };

/** What a scene sees every frame. Coordinates are CSS pixels in the viewport. */
export type Frame = {
  /** Seconds since the scene started, and since the last frame (capped). */
  t: number;
  dt: number;
  width: number;
  height: number;
  /** The pointer, from anywhere on the page (the canvas itself never takes events).
   *  `taps` counts presses (click or tap), so a scene can react to a new one at x, y. */
  pointer: { x: number; y: number; inside: boolean; taps: number };
  /** Smoothed scroll speed, px per second (signed). */
  scroll: number;
};

export type Scene = {
  /** Called on start and whenever the window resizes. */
  resize(width: number, height: number): void;
  /** Draw one frame. */
  frame(ctx: CanvasRenderingContext2D, frame: Frame): void;
  /** Reduced motion: draw one still, representative picture instead. Defaults to a single frame. */
  still?(ctx: CanvasRenderingContext2D, frame: Frame): void;
};

export type SceneSetup = { palette: Palette; intensity: Intensity; compact: boolean };

/** "#4fd1c1" (or "rgb(…)") to [r, g, b]. */
function toRGB(value: string, fallback: RGB): RGB {
  const v = value.trim();
  const hex = v.match(/^#([0-9a-f]{6})$/i);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const rgb = v.match(/rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/);
  return rgb ? [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])] : fallback;
}

export const rgba = ([r, g, b]: RGB, a: number) => `rgba(${r},${g},${b},${Math.max(0, Math.min(1, a)).toFixed(3)})`;

/**
 * Runs one full-screen canvas background scene. Sizes the canvas to the window
 * (devicePixelRatio capped at 2), tracks the pointer and scroll speed from the
 * window (the canvas layer stays pointer-events: none, so it never blocks
 * clicks), runs the animation loop and pauses it while the tab is hidden.
 * Under reduced motion it draws one still picture and stops.
 */
export function useCanvasLoop(
  create: (setup: SceneSetup) => Scene,
  { intensity, reduceMotion }: { intensity: Intensity; reduceMotion: boolean },
) {
  // `create` is a module-level factory in each variant, so it's stable across renders.
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;

    const css = getComputedStyle(document.documentElement);
    const palette: Palette = {
      accent: toRGB(css.getPropertyValue("--color-accent"), [79, 209, 193]),
      ink: toRGB(css.getPropertyValue("--color-ink"), [242, 244, 245]),
      canvas: toRGB(css.getPropertyValue("--color-canvas"), [11, 12, 14]),
    };
    const scene = create({ palette, intensity, compact: window.innerWidth < 640 });

    const pointer = { x: -9999, y: -9999, inside: false, taps: 0 };
    let width = 0;
    let height = 0;
    let scroll = 0;
    let lastScrollY = window.scrollY;
    let last = performance.now();
    const start = last;
    let raf = 0;

    const frameAt = (now: number): Frame => {
      const dt = Math.min(0.05, (now - last) / 1000);
      return { t: (now - start) / 1000, dt, width, height, pointer, scroll };
    };

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = window.innerWidth;
      height = window.innerHeight;
      el.width = Math.round(width * dpr);
      el.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scene.resize(width, height);
      if (reduceMotion) {
        ctx.clearRect(0, 0, width, height);
        (scene.still ?? scene.frame).call(scene, ctx, frameAt(performance.now()));
      }
    };

    const tick = (now: number) => {
      // Scroll speed, smoothed so a flick eases back down.
      const y = window.scrollY;
      const dt = Math.max(1, now - last) / 1000;
      scroll += ((y - lastScrollY) / dt - scroll) * 0.12;
      lastScrollY = y;
      scene.frame(ctx, frameAt(now));
      last = now;
      raf = requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.inside = true;
    };
    const onDown = (event: PointerEvent) => {
      onMove(event);
      pointer.taps++;
    };
    const onLeave = () => {
      pointer.inside = false;
    };
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (document.visibilityState === "visible" && !reduceMotion) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    if (!reduceMotion) {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      window.addEventListener("blur", onLeave);
      document.addEventListener("visibilitychange", onVisibility);
      raf = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [create, intensity, reduceMotion]);

  return canvas;
}
