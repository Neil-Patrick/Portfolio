"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { cssVars } from "@/lib/css-vars";
import { Icon } from "./icons";

/** How long each project stays before the next slides in. */
const DURATION = 6000;
/** Pointer travel (px) that turns a drag or swipe into a move. */
const SWIPE = 60;
/** Pointer travel (px) before a press counts as a drag, not a click. */
const DRAG_THRESHOLD = 6;

/**
 * The reduced-motion setting, safe for hydration: the server and the first
 * browser render both assume "no preference" (so the HTML matches), then it
 * updates to the real setting and follows changes.
 */
const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeReduce = (onChange: () => void) => {
  const query = window.matchMedia(REDUCE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const useReduceMotion = () =>
  useSyncExternalStore(
    subscribeReduce,
    () => window.matchMedia(REDUCE).matches,
    () => false,
  );

/**
 * Home's projects as an auto-rotating carousel: one large card in the middle,
 * the previous and next peeking dimmed at the sides. Every 6s the next one
 * slides in (a teal bar under the card shows the time left), looping round.
 *
 * It pauses while hovered, while anything in it has keyboard focus, while
 * touched, when the tab is hidden and when it is off screen. The Pause/Play
 * button stops it for good (WCAG 2.2.2), and under reduced motion it starts
 * stopped, with an instant swap; Play still starts it. Move it with the arrow
 * buttons, the dots, a swipe or mouse drag, the left and right arrow keys, or a
 * click on a peeking card. The peeking cards are inert, so keyboard and screen
 * reader users only meet the one in the middle; a polite live region names the
 * new project after a manual move (never while it rotates on its own).
 *
 * The cards themselves are rendered on the server (`slides`); this only moves them.
 */
export function ProjectCarousel({ slides, names }: { slides: ReactNode[]; names: string[] }) {
  const count = slides.length;
  const reduceMotion = useReduceMotion();
  const [index, setIndex] = useState(0);
  /** Null until the visitor presses Pause or Play: then their choice wins. */
  const [choice, setChoice] = useState<boolean | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [announce, setAnnounce] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const elapsed = useRef(0);
  const drag = useRef({ active: false, moved: false, startX: 0, touch: false });

  const playing = choice ?? !reduceMotion;
  const running = playing && !hovered && !focused && onScreen && !tabHidden && dragX === 0;

  const goTo = useCallback(
    (next: number, manual: boolean) => {
      setIndex(((next % count) + count) % count);
      elapsed.current = 0;
      if (bar.current) bar.current.style.transform = "scaleX(0)";
      setAnnounce(manual);
    },
    [count],
  );

  // Off screen and hidden tabs pause it.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.35 });
    observer.observe(el);
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // The timer: counts only while running, fills the bar, and moves on when full.
  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      elapsed.current += now - last;
      last = now;
      const share = Math.min(elapsed.current / DURATION, 1);
      if (bar.current) bar.current.style.transform = `scaleX(${share})`;
      if (share >= 1) {
        goTo(index + 1, false);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, index, goTo]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") goTo(index + 1, true);
    else if (event.key === "ArrowLeft") goTo(index - 1, true);
    else return;
    event.preventDefault();
  };

  // Swipe (touch) and drag (mouse): the track follows the pointer, then moves on past SWIPE.
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    drag.current = { active: true, moved: false, startX: event.clientX, touch: event.pointerType !== "mouse" };
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.active) return;
    const dx = event.clientX - d.startX;
    if (!d.moved && Math.abs(dx) > DRAG_THRESHOLD) {
      d.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (d.moved) setDragX(dx);
  };
  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.active) return;
    d.active = false;
    const dx = event.clientX - d.startX;
    setDragX(0);
    if (d.moved && Math.abs(dx) > SWIPE) goTo(index + (dx < 0 ? 1 : -1), true);
  };
  // A press that turned into a drag is not a click on the card under it.
  const onClickCapture = (event: MouseEvent) => {
    if (drag.current.moved) {
      event.preventDefault();
      event.stopPropagation();
      drag.current.moved = false;
    }
  };

  return (
    <div
      ref={root}
      role="region"
      aria-roledescription="carousel"
      aria-label="Highlighted projects"
      className="project-carousel"
      data-project-carousel
      data-running={running || undefined}
      onKeyDown={onKeyDown}
      onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <div
        className="project-carousel-viewport cursor-hand-open touch-pan-y select-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
      >
        <div
          className="project-carousel-track"
          data-dragging={dragX !== 0 || undefined}
          style={cssVars({ "--index": String(index), "--drag": `${dragX}px` })}
        >
          {slides.map((slide, i) => {
            const active = i === index;
            return (
              <div
                key={names[i]}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}: ${names[i]}`}
                className="project-carousel-slide relative"
                data-active={active || undefined}
              >
                <div inert={!active} className="h-full">
                  {slide}
                </div>
                {/* A peeking card: a click brings it to the middle (pointer only; keyboard uses the controls). */}
                {!active && (
                  <div aria-hidden className="cursor-hand-point absolute inset-0" onClick={() => goTo(i, true)} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Time left on this project, then the controls. */}
      <div className="mx-auto mt-4 w-(--slide) max-w-full">
        <span aria-hidden className="block h-px w-full bg-line-strong">
          <span ref={bar} className="project-carousel-bar block h-full origin-left bg-accent" style={{ transform: "scaleX(0)" }} />
        </span>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => goTo(index - 1, true)}
              aria-label="Previous project"
              className="btn-chip inline-flex size-11 items-center justify-center border border-line-strong"
            >
              <Icon icon={ChevronLeft} />
            </button>
            <ul className="flex items-center" aria-label="Choose a project">
              {names.map((name, i) => (
                <li key={name}>
                  <button
                    type="button"
                    onClick={() => goTo(i, true)}
                    aria-label={`Show project ${i + 1}: ${name}`}
                    aria-current={i === index || undefined}
                    className="group grid size-11 place-items-center"
                  >
                    <span
                      aria-hidden
                      className={`block h-0.5 transition-[width,background-color] duration-300 ${
                        i === index ? "w-6 bg-accent" : "w-3 bg-line-strong group-hover:bg-ink-muted group-focus-visible:bg-ink-muted"
                      }`}
                    />
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => goTo(index + 1, true)}
              aria-label="Next project"
              className="btn-chip inline-flex size-11 items-center justify-center border border-line-strong"
            >
              <Icon icon={ChevronRight} />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setChoice(!playing)}
            className="btn-chip inline-flex min-h-11 items-center gap-2 border border-line-strong px-4"
            data-carousel-toggle
          >
            <Icon icon={playing ? Pause : Play} />
            <span className="hud-label text-sm">{playing ? "Pause" : "Play"}</span>
          </button>
        </div>
      </div>

      <p className="sr-only" aria-live={announce ? "polite" : "off"} aria-atomic>
        Project {index + 1} of {count}: {names[index]}
      </p>
    </div>
  );
}
