"use client";

import { useEffect, useRef, useState } from "react";
import { CHECKED_IN, POLL_MS, tabId, type Presence } from "@/lib/presence";

/**
 * "Live Now": how many people have the site open, and for the latest few,
 * their country and the page they're on (see src/lib/presence.ts). Reads
 * /api/presence every POLL_MS, but only while this is on screen and the tab
 * is visible. Before the first answer it says it's checking; if the feed
 * fails it says so, never a made-up number.
 */
export function LivePresence() {
  const ref = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<Presence | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let onScreen = false;
    let timer: number | undefined;
    let controller: AbortController | undefined;

    const load = async () => {
      controller?.abort();
      controller = new AbortController();
      try {
        const me = tabId();
        const response = await fetch(`/api/presence${me ? `?me=${me}` : ""}`, { signal: controller.signal, cache: "no-store" });
        if (!response.ok) throw new Error(String(response.status));
        setData((await response.json()) as Presence);
        setFailed(false);
      } catch (error) {
        if ((error as Error).name !== "AbortError") setFailed(true);
      }
    };
    const sync = () => {
      window.clearInterval(timer);
      timer = undefined;
      if (onScreen && document.visibilityState === "visible") {
        load();
        timer = window.setInterval(load, POLL_MS);
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    // This tab has just checked in: read again now rather than at the next poll.
    const onCheckedIn = () => {
      if (onScreen && document.visibilityState === "visible") load();
    };
    observer.observe(el);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener(CHECKED_IN, onCheckedIn);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener(CHECKED_IN, onCheckedIn);
      window.clearInterval(timer);
      controller?.abort();
    };
  }, []);

  const more = data ? data.count - data.visitors.length : 0;

  return (
    <div ref={ref} data-live-presence>
      <p className="flex items-center gap-3">
        <span aria-hidden className={`size-2.5 shrink-0 rounded-full ${data?.count ? "status-glow bg-accent" : "bg-line-strong"}`} />
        <span className="hud-label text-sm text-ink-muted">Live Now</span>
      </p>
      <p className="mt-1 font-display text-4xl font-bold tabular-nums sm:text-5xl" data-live-count>
        {data ? data.count.toLocaleString("en-US") : "–"}
        <span className="sr-only">{data ? (data.count === 1 ? " person on the site" : " people on the site") : " (checking)"}</span>
      </p>

      {failed && !data ? (
        <p className="mt-3 text-sm text-ink-muted">Live visitors are unavailable right now.</p>
      ) : !data ? (
        <p className="mt-3 text-sm text-ink-muted">Checking who&rsquo;s here&hellip;</p>
      ) : data.count === 0 ? (
        <p className="mt-3 text-sm text-ink-muted">No one else is here right now.</p>
      ) : (
        <ul className="mt-4 grid gap-px text-sm" data-live-list>
          {data.visitors.map((visitor, i) => (
            <li key={i} className="flex items-baseline justify-between gap-4 border-b border-line py-2">
              <span className="min-w-0 truncate">
                {visitor.country ?? "Unknown location"}
                {visitor.you && <span className="ml-2 text-accent">(you)</span>}
              </span>
              <span className="shrink-0 hud-label text-xs text-ink-muted">{visitor.page}</span>
            </li>
          ))}
          {more > 0 && <li className="pt-2 text-ink-muted">+{more.toLocaleString("en-US")} more</li>}
        </ul>
      )}
    </div>
  );
}
