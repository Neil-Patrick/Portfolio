"use client";

import { rgba, useCanvasLoop, type Intensity, type Scene, type SceneSetup } from "./useCanvasLoop";

const CELL = 64;
const PARALLAX = 0.3;
const SPEED = 320; // px per second
const TAIL = 110; // px
const FADE = 160; // px of travel over which a pulse fades out at the end
/** Seconds between pulses that start on their own: the shortest gap, plus up to SPREAD more at random. */
const AMBIENT = { full: 1.5, calm: 2.5 };
const SPREAD = { full: 1.5, calm: 2 };

type Dir = [number, number];
/** A pulse runs along the grid lines. Coordinates are in grid space (y without the scroll offset). */
type Pulse = { x: number; y: number; dir: Dir; travelled: number; range: number; corners: [number, number][] };

const DIRS: Dir[] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

/**
 * Signal pulses: the site's faint 64px grid, still, with teal pulses running
 * along its lines like signals on a circuit board. A click or tap sends four
 * pulses out from the nearest crossing; now and then one sets off on its own.
 * At crossings a pulse sometimes turns a corner. The grid drifts slowly with
 * scroll. Calmer (fewer, shorter, dimmer pulses) on the section pages.
 * Nothing is redrawn while no pulse is running and nothing scrolls.
 */
function createPulseGrid({ palette, intensity }: SceneSetup): Scene {
  const full = intensity === "full";
  const lineAlpha = full ? 0.085 : 0.06;
  const strength = full ? 1 : 0.65;
  let w = 0;
  let h = 0;
  let pulses: Pulse[] = [];
  let taps = 0;
  let nextAmbient = 1;
  let drawn = "";

  const spawn = (x: number, y: number, dir: Dir, range: number) => {
    if (pulses.length < 28) pulses.push({ x, y, dir, travelled: 0, range, corners: [[x, y]] });
  };

  const advance = (p: Pulse, distance: number) => {
    let left = distance;
    while (left > 0) {
      // Distance to the next crossing along the current direction.
      const along = p.dir[0] !== 0 ? p.x : p.y;
      const sign = p.dir[0] + p.dir[1];
      const next = sign > 0 ? Math.floor(along / CELL + 1e-6) * CELL + CELL : Math.ceil(along / CELL - 1e-6) * CELL - CELL;
      const gap = Math.abs(next - along);
      const step = Math.min(left, gap);
      p.x += p.dir[0] * step;
      p.y += p.dir[1] * step;
      p.travelled += step;
      left -= step;
      if (step === gap && Math.random() < 0.28) {
        // Turn a corner at this crossing.
        p.corners.push([p.x, p.y]);
        p.dir = p.dir[0] !== 0 ? [0, Math.random() < 0.5 ? 1 : -1] : [Math.random() < 0.5 ? 1 : -1, 0];
      }
    }
    // Keep only the corners still inside the tail.
    while (p.corners.length > 1) {
      const [cx, cy] = p.corners[1];
      if (Math.abs(p.x - cx) + Math.abs(p.y - cy) > TAIL) p.corners.shift();
      else break;
    }
  };

  const drawGrid = (ctx: CanvasRenderingContext2D, offset: number) => {
    ctx.beginPath();
    for (let x = 0.5; x <= w; x += CELL) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = offset - CELL + 0.5; y <= h; y += CELL) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.lineWidth = 1;
    ctx.strokeStyle = rgba(palette.ink, lineAlpha);
    ctx.stroke();
  };

  const drawPulse = (ctx: CanvasRenderingContext2D, p: Pulse, offset: number) => {
    const fade = Math.min(1, (p.range - p.travelled) / FADE, p.travelled / 24) * strength;
    if (fade <= 0) return;
    // The tail: from the head back along the path (through any corners), TAIL px long.
    const points: [number, number][] = [[p.x, p.y + offset]];
    let budget = TAIL;
    let [hx, hy] = [p.x, p.y];
    for (let i = p.corners.length - 1; i >= 0 && budget > 0; i--) {
      const [cx, cy] = p.corners[i];
      const d = Math.abs(hx - cx) + Math.abs(hy - cy);
      if (d >= budget) {
        const t = budget / d;
        points.push([hx + (cx - hx) * t, hy + (cy - hy) * t + offset]);
        budget = 0;
      } else {
        points.push([cx, cy + offset]);
        budget -= d;
        [hx, hy] = [cx, cy];
      }
    }
    const end = points[points.length - 1];
    const gradient = ctx.createLinearGradient(p.x, p.y + offset, end[0], end[1]);
    gradient.addColorStop(0, rgba(palette.accent, 0.9 * fade));
    gradient.addColorStop(1, rgba(palette.accent, 0));
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(points[0][0] + 0.5, points[0][1] + 0.5);
    for (const [x, y] of points.slice(1)) ctx.lineTo(x + 0.5, y + 0.5);
    ctx.stroke();
    // The bright head, with a soft glow.
    ctx.fillStyle = rgba(palette.accent, 0.18 * fade);
    ctx.beginPath();
    ctx.arc(p.x + 0.5, p.y + offset + 0.5, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = rgba(palette.accent, fade);
    ctx.beginPath();
    ctx.arc(p.x + 0.5, p.y + offset + 0.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
  };

  return {
    resize(width, height) {
      w = width;
      h = height;
      drawn = "";
    },
    frame(ctx, { dt, pointer }) {
      // The grid's scroll drift. The lines repeat every cell, so they're drawn with the
      // wrapped value; pulses use the full one, so they glide with the grid instead of
      // jumping a cell each time the wrapped value rolls over.
      const drift = -window.scrollY * PARALLAX;
      const offset = drift % CELL;
      // A click or tap: four pulses from the nearest crossing.
      if (pointer.taps !== taps) {
        taps = pointer.taps;
        const gx = Math.round(pointer.x / CELL) * CELL;
        const gy = Math.round((pointer.y - drift) / CELL) * CELL;
        for (const dir of DIRS) spawn(gx, gy, dir, full ? 520 : 380);
      }
      // Now and then, one on its own from a random crossing on screen.
      nextAmbient -= dt;
      if (nextAmbient <= 0) {
        nextAmbient = AMBIENT[intensity] + Math.random() * SPREAD[intensity];
        const gx = Math.floor(Math.random() * (w / CELL)) * CELL;
        const gy = Math.floor((Math.random() * h - drift) / CELL) * CELL;
        spawn(gx, gy, DIRS[Math.floor(Math.random() * 4)], full ? 700 : 480);
      }
      for (const p of pulses) advance(p, SPEED * dt);
      pulses = pulses.filter((p) => p.travelled < p.range);

      const state = `${w}x${h} ${offset.toFixed(1)}`;
      if (pulses.length === 0 && state === drawn) return;
      drawn = pulses.length === 0 ? state : "";
      ctx.clearRect(0, 0, w, h);
      drawGrid(ctx, offset);
      for (const p of pulses) drawPulse(ctx, p, drift);
    },
    still(ctx) {
      ctx.clearRect(0, 0, w, h);
      drawGrid(ctx, 0);
    },
  };
}

export function PulseGrid({ intensity, reduceMotion }: { intensity: Intensity; reduceMotion: boolean }) {
  const canvas = useCanvasLoop(createPulseGrid, { intensity, reduceMotion });
  return <canvas ref={canvas} className="bg-grid-mask absolute inset-0 size-full" data-bg-canvas="grid" />;
}
