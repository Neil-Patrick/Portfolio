"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { cssVars } from "@/lib/css-vars";
import { whenIntroDone } from "@/lib/intro";

/**
 * The name's scanline slices: each a horizontal band of the same text. Where
 * each starts its tune-in (px, sideways) and how late (ms), fixed (not random)
 * so the server and client markup match.
 */
const SLICES = [
  { from: -140, delay: 0 },
  { from: 90, delay: 90 },
  { from: -60, delay: 40 },
  { from: 160, delay: 140 },
  { from: -110, delay: 70 },
  { from: 50, delay: 180 },
  { from: -80, delay: 110 },
];
/** A hair of overlap between bands, so no seam shows between slices. */
const OVERLAP = 0.4;
/** Most a slice shifts (px) and splits (px) when the pointer is right on it. */
const MAX_SHIFT = 28;
const MAX_SPLIT = 6;
/** How far (in slice heights) the pointer's pull reaches. */
const REACH = 1.6;

/**
 * Home's first screen, "TV tuning" (globals.css, "TV tuning"). The name is
 * drawn as horizontal scanline slices that tune in when the loading screen
 * clears: each drifts in from the side with a teal/magenta colour split and
 * locks into place, a faint interference band rolls past once. Afterwards the
 * pointer detunes the slices near it (they shear sideways and split), and they
 * spring back when it leaves; a tap re-tunes the whole name; now and then one
 * slice glitches for a beat. The h1's text is the real name (screen readers
 * get only that); under reduced motion it is simply shown, still.
 */
export function NameTuner({ name, children }: { name: string; children?: ReactNode }) {
  const reduceMotion = useReducedMotion();
  const [tuned, setTuned] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const slices = useRef<(HTMLSpanElement | null)[]>([]);
  const frame = useRef(0);

  // Tune in once the loading screen has cleared (at once when it doesn't play).
  useEffect(() => whenIntroDone(() => setTuned(true)), []);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const detune = (clientX: number, clientY: number) => {
    const box = stage.current?.getBoundingClientRect();
    if (!box) return;
    const band = box.height / SLICES.length;
    // Lean toward the pointer's side of the name.
    const lean = Math.max(-1, Math.min(1, ((clientX - box.left) / box.width) * 2 - 1));
    slices.current.forEach((el, i) => {
      if (!el) return;
      const centre = box.top + band * (i + 0.5);
      const pull = Math.max(0, 1 - Math.abs(clientY - centre) / (band * REACH));
      const direction = (i % 2 === 0 ? 1 : -1) * 0.6 + lean * 0.4;
      el.style.setProperty("--tv-dx", `${(direction * MAX_SHIFT * pull).toFixed(1)}`);
      el.style.setProperty("--tv-split", `${(MAX_SPLIT * pull).toFixed(1)}`);
    });
  };
  const settle = () => {
    cancelAnimationFrame(frame.current);
    slices.current.forEach((el) => {
      el?.style.setProperty("--tv-dx", "0");
      el?.style.setProperty("--tv-split", "0");
    });
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    // Mouse and pen hover detune; a finger only taps (re-tune), so scrolling stays free.
    if (reduceMotion || !tuned || event.pointerType === "touch") return;
    const { clientX, clientY } = event;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => detune(clientX, clientY));
  };
  const retune = () => {
    if (reduceMotion) return;
    settle();
    setTuned(false);
    requestAnimationFrame(() => requestAnimationFrame(() => setTuned(true)));
  };

  return (
    <div
      className="tv-stage relative flex w-full flex-1 flex-col items-center justify-center"
      data-tuned={tuned || undefined}
      onPointerMove={onPointerMove}
      onPointerLeave={settle}
    >
      {/* One faint interference band rolls down the screen as it tunes in. */}
      <span aria-hidden className="tv-roll pointer-events-none absolute inset-x-0 top-0" />

      <div className="container-page @container flex flex-col items-center text-center">
        <div
          ref={stage}
          className="tv-name relative font-display text-name font-bold text-balance text-ink"
          // A tap (or click) on the name re-tunes it: a flourish for pointers, not a control.
          onPointerUp={retune}
        >
          {/* The real heading, once: transparent text that sets the size and line breaks
              (and stays selectable and readable); the decorative slices draw over it. */}
          <h1 id="home-name" className="text-transparent">
            {name}
          </h1>
          <span aria-hidden>
            {SLICES.map((slice, i) => {
              const top = (i * 100) / SLICES.length;
              const bottom = 100 - ((i + 1) * 100) / SLICES.length;
              return (
                <span
                  key={i}
                  ref={(el) => {
                    slices.current[i] = el;
                  }}
                  className="tv-slice absolute inset-0 block"
                  data-slice={i}
                  style={cssVars({
                    "--top": `${Math.max(0, top - OVERLAP)}%`,
                    "--bottom": `${Math.max(0, bottom - OVERLAP)}%`,
                    "--tune-from": slice.from,
                    "--tune-delay": `${slice.delay}ms`,
                    "--idle-delay": `${2 + i * 1.1}s`,
                  })}
                >
                  <span className="tv-slice-text block">{name}</span>
                </span>
              );
            })}
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}
