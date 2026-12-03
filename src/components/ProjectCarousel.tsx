"use client";

import { useEffect, useRef, useSyncExternalStore, type FocusEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";

/** Gliding speed, in px per second. */
const SPEED = 40;
/** After a drag or touch, gliding starts again this long after the last input. */
const RESUME_MS = 1200;
/** Pointer travel (px) before a press counts as a drag, not a click. */
const DRAG_THRESHOLD = 6;
/**
 * The set of tiles is drawn this many times end to end, so the strip never
 * runs out at any width. The second copy is the real one (links you can
 * reach); the others are hidden copies for the loop.
 */
const COPIES = 4;
const REAL = 1;

/**
 * The reduced-motion setting, safe for hydration: the server and the first
 * browser render both assume "no preference", then it follows the real setting.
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
 * Keeps the loop position within half a set either side of the real copy, so
 * the reachable tiles stay the ones on screen (and centring a focused tile
 * never needs a jump afterwards).
 */
const wrap = (x: number, m: number) => ((((x + m / 2) % m) + m) % m) - m / 2;

/**
 * Home's projects as an endless strip of screenshots gliding slowly left (no
 * buttons). It eases to a stop while hovered, while a tile has keyboard focus
 * (that tile is brought to the middle), while touched, and stops working when
 * off screen or in a hidden tab. Drag it with a mouse or finger: it coasts
 * after you let go, and glides on about a second later. Under reduced motion
 * it never moves on its own (dragging still works, without coasting).
 *
 * Only one copy of the tiles is reachable: the loop's extra copies are inert
 * and hidden from screen readers, so each project is met once. The tiles are
 * rendered on the server (`tiles`); this only moves them, writing the
 * transform directly each frame (no React re-render while it moves).
 */
export function ProjectCarousel({ tiles }: { tiles: ReactNode[] }) {
  const reduceMotion = useReduceMotion();
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const reduceRef = useRef(reduceMotion);
  /** Everything the frame loop reads; refs, so moving never re-renders. */
  const s = useRef({
    x: 0, // offset from the real copy's start, px (kept within half a set either way)
    v: 0, // current gliding speed, px/s
    coast: 0, // speed left over from a drag, px/s
    setWidth: 0,
    hovered: false,
    focused: false,
    lastInput: -Infinity,
    drag: { down: false, moved: false, startX: 0, startOffset: 0, lastX: 0, lastT: 0, velocity: 0 },
  });

  useEffect(() => {
    reduceRef.current = reduceMotion;
  }, [reduceMotion]);

  useEffect(() => {
    const view = viewport.current;
    const strip = track.current;
    if (!view || !strip) return;
    const state = s.current;

    const draw = () => {
      strip.style.transform = `translate3d(${-(state.setWidth + state.x)}px, 0, 0)`;
    };
    // One copy's width, gap included: from the first tile of the real copy to the first of the next.
    const measure = () => {
      const first = strip.querySelector<HTMLElement>(`[data-copy="${REAL}"]`);
      const next = strip.querySelector<HTMLElement>(`[data-copy="${REAL + 1}"]`);
      state.setWidth = first && next ? next.offsetLeft - first.offsetLeft : 0;
      if (state.setWidth && !state.focused) state.x = wrap(state.x, state.setWidth);
      draw();
    };

    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      if (state.setWidth && !state.drag.down) {
        if (state.coast) {
          state.x += state.coast * dt;
          state.coast *= Math.exp(-dt * 3.5);
          if (Math.abs(state.coast) < 8) state.coast = 0;
        } else {
          const idle = performance.now() - state.lastInput > RESUME_MS;
          const target = !reduceRef.current && !state.hovered && !state.focused && idle ? SPEED : 0;
          // Ease into and out of gliding, never a jolt.
          state.v += (target - state.v) * Math.min(1, dt * 2.5);
          if (Math.abs(state.v) < 0.5 && target === 0) state.v = 0;
          state.x += state.v * dt;
        }
        if (!state.focused) state.x = wrap(state.x, state.setWidth);
        draw();
      }
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (frame) return;
      last = 0;
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    // Runs only while on screen and in a visible tab.
    let onScreen = false;
    const sync = () => (onScreen && !document.hidden ? start() : stop());
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    observer.observe(view);
    document.addEventListener("visibilitychange", sync);
    const resize = new ResizeObserver(measure);
    resize.observe(view);
    measure();

    return () => {
      stop();
      observer.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const state = s.current;
    state.coast = 0;
    state.v = 0;
    state.lastInput = performance.now();
    state.drag = {
      down: true,
      moved: false,
      startX: event.clientX,
      startOffset: state.x,
      lastX: event.clientX,
      lastT: event.timeStamp,
      velocity: 0,
    };
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = s.current;
    const d = state.drag;
    if (!d.down) return;
    if (!d.moved && Math.abs(event.clientX - d.startX) > DRAG_THRESHOLD) {
      d.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (!d.moved) return;
    // Speed over at least 12ms, so a burst of close-together events can't spike it.
    const dt = (event.timeStamp - d.lastT) / 1000;
    if (dt >= 0.012) {
      d.velocity = d.velocity * 0.5 + (-(event.clientX - d.lastX) / dt) * 0.5;
      d.lastX = event.clientX;
      d.lastT = event.timeStamp;
    }
    state.x = d.startOffset - (event.clientX - d.startX);
    state.lastInput = performance.now();
    if (track.current) track.current.style.transform = `translate3d(${-(state.setWidth + state.x)}px, 0, 0)`;
  };
  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    const state = s.current;
    const d = state.drag;
    if (!d.down) return;
    d.down = false;
    state.lastInput = performance.now();
    // Coasts only if it was still moving when let go.
    const resting = event.timeStamp - d.lastT > 100;
    if (d.moved && !resting && !reduceRef.current) state.coast = Math.max(-2000, Math.min(2000, d.velocity));
  };
  // A press that turned into a drag is not a click on the tile under it.
  const onClickCapture = (event: MouseEvent) => {
    if (s.current.drag.moved) {
      event.preventDefault();
      event.stopPropagation();
      s.current.drag.moved = false;
    }
  };

  // Keyboard focus on a tile stops the strip with that tile in the middle.
  const onFocus = (event: FocusEvent<HTMLDivElement>) => {
    const state = s.current;
    const view = viewport.current;
    const tile = (event.target as HTMLElement).closest<HTMLElement>("[data-tile]");
    state.focused = true;
    state.v = 0;
    state.coast = 0;
    if (!view || !tile || !state.setWidth) return;
    view.scrollLeft = 0; // the browser may have scrolled the clipped strip to show the focused link
    state.x = tile.offsetLeft - state.setWidth - (view.clientWidth - tile.offsetWidth) / 2;
    if (track.current) track.current.style.transform = `translate3d(${-(state.setWidth + state.x)}px, 0, 0)`;
  };
  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) s.current.focused = false;
  };

  return (
    <div
      role="region"
      aria-label="Highlighted projects"
      className="project-strip"
      data-project-carousel
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") s.current.hovered = true;
      }}
      onPointerLeave={() => {
        s.current.hovered = false;
      }}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      <div
        ref={viewport}
        className="project-strip-viewport cursor-hand-open touch-pan-y select-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
        // The browser's own image drag would cancel the pointer mid-drag.
        onDragStart={(event) => event.preventDefault()}
        onScroll={(event) => {
          event.currentTarget.scrollLeft = 0;
        }}
      >
        <div ref={track} className="project-strip-track">
          {Array.from({ length: COPIES }, (_, copy) =>
            tiles.map((tile, i) => (
              <div
                key={`${copy}-${i}`}
                className="project-strip-tile"
                data-tile
                data-copy={i === 0 ? copy : undefined}
                data-real={copy === REAL || undefined}
                inert={copy !== REAL}
                aria-hidden={copy !== REAL || undefined}
              >
                {tile}
              </div>
            )),
          )}
        </div>
      </div>
    </div>
  );
}
