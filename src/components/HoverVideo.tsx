"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A short, muted video loop over a project's screenshot, playing while its
 * card or frame (the nearest `.group`) is hovered or has keyboard focus, and
 * fading out again after. It fills its parent (which sets the frame), loads
 * nothing until first played (`preload="none"`), and is decorative: the
 * screenshot's alt text already describes the project. On touch screens and
 * under reduced motion it never plays, so the screenshot stays.
 */
export function HoverVideo({ webm, mp4 }: { webm: string; mp4: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = video.current;
    const group = el?.closest<HTMLElement>(".group");
    if (!el || !group) return;
    const canPlay = () =>
      window.matchMedia("(hover: hover)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = () => {
      if (!canPlay()) return;
      el.play().then(
        () => setPlaying(true),
        () => setPlaying(false),
      );
    };
    const stop = () => {
      el.pause();
      setPlaying(false);
    };
    const onFocusOut = (event: FocusEvent) => {
      if (!group.contains(event.relatedTarget as Node | null)) stop();
    };
    group.addEventListener("pointerenter", start);
    group.addEventListener("pointerleave", stop);
    group.addEventListener("focusin", start);
    group.addEventListener("focusout", onFocusOut);
    return () => {
      group.removeEventListener("pointerenter", start);
      group.removeEventListener("pointerleave", stop);
      group.removeEventListener("focusin", start);
      group.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  return (
    <video
      ref={video}
      aria-hidden
      muted
      loop
      playsInline
      preload="none"
      tabIndex={-1}
      data-hover-video
      data-playing={playing || undefined}
      className="hover-video pointer-events-none absolute inset-0 size-full object-cover"
    >
      <source src={webm} type="video/webm" />
      <source src={mp4} type="video/mp4" />
    </video>
  );
}
