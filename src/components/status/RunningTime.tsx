"use client";

import { useSyncExternalStore } from "react";

/**
 * How long the site has been running, ticking every second: "16d 04h 12m 09s".
 * The time comes from the visitor's clock, so the server renders dashes and
 * the browser fills the numbers in just after loading (no hydration mismatch).
 * Not a live region: a screen reader reads it when reached, not every second.
 */

const subscribe = (tick: () => void) => {
  const timer = window.setInterval(tick, 1000);
  return () => window.clearInterval(timer);
};
/** Whole seconds, so the value only changes once a second. */
const nowSeconds = () => Math.floor(Date.now() / 1000);
const onServer = () => null;

const UNITS = [
  { short: "d", long: "days", seconds: 86_400 },
  { short: "h", long: "hours", seconds: 3_600 },
  { short: "m", long: "minutes", seconds: 60 },
  { short: "s", long: "seconds", seconds: 1 },
];

export function RunningTime({ since }: { since: string }) {
  const now = useSyncExternalStore(subscribe, nowSeconds, onServer);
  const elapsed = now === null ? null : Math.max(0, now - Math.floor(Date.parse(since) / 1000));

  return (
    <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-display text-4xl font-bold tabular-nums sm:text-5xl" data-running-time>
      {UNITS.map((unit, i) => {
        // Days are whole; the rest wrap (hours under 24, minutes and seconds under 60).
        const n = elapsed === null ? null : Math.floor(elapsed / unit.seconds) % (i === 0 ? Infinity : UNITS[i - 1].seconds / unit.seconds);
        const value = n === null ? "––" : i === 0 ? String(n) : String(n).padStart(2, "0");
        return (
          <span key={unit.short} className="whitespace-nowrap">
            {value}
            <span aria-hidden className="ml-0.5 text-xl text-ink-muted sm:text-2xl">
              {unit.short}
            </span>
            <span className="sr-only"> {unit.long}</span>
          </span>
        );
      })}
    </p>
  );
}
