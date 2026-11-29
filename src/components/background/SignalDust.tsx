"use client";

import { rgba, useCanvasLoop, type Intensity, type Scene, type SceneSetup } from "./useCanvasLoop";

type Speck = { x: number; y: number; vx: number; vy: number; ox: number; oy: number; size: number; base: number; phase: number; glow: number };

/** How far the pointer's touch reaches, and how close two lit specks must be to link, in px. */
const REACH = 150;
const LINK = 95;

/**
 * Signal dust: sparse specks like dust on an old CRT screen, neutral white,
 * slowly drifting and twinkling. Near the pointer they light up teal and are
 * gently pushed aside, springing back as it passes; lit specks near each
 * other join with short teal threads, a signal briefly running through the
 * dust, which fade with their glow. So teal only ever marks where you've
 * interacted. Calmer (fewer, dimmer specks) on the section pages.
 */
function createSignalDust({ palette, intensity, compact }: SceneSetup): Scene {
  let specks: Speck[] = [];
  let w = 0;
  let h = 0;
  const strength = intensity === "full" ? 1 : 0.6;

  const draw = (ctx: CanvasRenderingContext2D, t: number) => {
    ctx.clearRect(0, 0, w, h);
    // Threads between lit specks, only where the pointer has been.
    const lit = specks.filter((s) => s.glow > 0.06);
    ctx.lineWidth = 1;
    for (let i = 0; i < lit.length; i++) {
      const a = lit[i];
      for (let j = i + 1; j < lit.length; j++) {
        const b = lit[j];
        const d = Math.hypot(a.x + a.ox - b.x - b.ox, a.y + a.oy - b.y - b.oy);
        if (d < LINK) {
          ctx.strokeStyle = rgba(palette.accent, Math.min(a.glow, b.glow) * (1 - d / LINK) * 0.85 * strength);
          ctx.beginPath();
          ctx.moveTo(a.x + a.ox, a.y + a.oy);
          ctx.lineTo(b.x + b.ox, b.y + b.oy);
          ctx.stroke();
        }
      }
    }
    for (const s of specks) {
      const twinkle = 0.55 + 0.45 * Math.sin(t * 1.3 + s.phase);
      const a = Math.min(1, s.base * twinkle + s.glow) * strength;
      const x = s.x + s.ox;
      const y = s.y + s.oy;
      // A soft halo, then the bright core; lit specks turn teal.
      const colour = s.glow > 0.15 ? palette.accent : palette.ink;
      ctx.fillStyle = rgba(colour, a * 0.18);
      ctx.beginPath();
      ctx.arc(x, y, s.size * 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = rgba(colour, a);
      ctx.beginPath();
      ctx.arc(x, y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  return {
    resize(width, height) {
      w = width;
      h = height;
      const count = Math.round(((w * h) / 5000) * (intensity === "full" ? 1 : 0.6) * (compact ? 0.6 : 1));
      specks = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6 - 2,
        ox: 0,
        oy: 0,
        size: 0.8 + Math.random() * 1.3,
        base: 0.3 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        glow: 0,
      }));
    },
    frame(ctx, { t, dt, pointer }) {
      for (const s of specks) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.x < -5) s.x = w + 5;
        if (s.x > w + 5) s.x = -5;
        if (s.y < -5) s.y = h + 5;
        if (s.y > h + 5) s.y = -5;
        let push = 0;
        if (pointer.inside) {
          const dx = s.x + s.ox - pointer.x;
          const dy = s.y + s.oy - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < REACH && d > 0.5) {
            push = (1 - d / REACH) ** 2;
            s.ox += (dx / d) * push * 90 * dt;
            s.oy += (dy / d) * push * 90 * dt;
          }
        }
        // Spring back home, and let the glow fade (about a second).
        s.ox -= s.ox * Math.min(1, dt * 2.2);
        s.oy -= s.oy * Math.min(1, dt * 2.2);
        s.glow = Math.max(push * 1.2, s.glow - dt * 0.9);
      }
      draw(ctx, t);
    },
    still(ctx) {
      draw(ctx, 0);
    },
  };
}

export function SignalDust({ intensity, reduceMotion }: { intensity: Intensity; reduceMotion: boolean }) {
  const canvas = useCanvasLoop(createSignalDust, { intensity, reduceMotion });
  return <canvas ref={canvas} className="absolute inset-0 size-full" data-bg-canvas="signal" />;
}
