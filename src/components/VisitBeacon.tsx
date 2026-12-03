"use client";

import { usePagePath } from "@/lib/use-page-path";
import { useEffect } from "react";
import { CHECKED_IN, HEARTBEAT_MS, tabId } from "@/lib/presence";

const KEY = "np-visit-counted";

/**
 * Tells /api/visit about this visit, once per tab session, on whichever page
 * the visitor lands. Skipped for automated browsers (navigator.webdriver, so
 * tests and most bots never count). Renders nothing.
 */
export function VisitBeacon() {
  useEffect(() => {
    try {
      if (navigator.webdriver || sessionStorage.getItem(KEY)) return;
      sessionStorage.setItem(KEY, "1");
    } catch {
      return;
    }
    fetch("/api/visit", { method: "POST", keepalive: true }).catch(() => {});
  }, []);
  return null;
}

/**
 * Checks this tab in with /api/presence (Home's Live Now list): at once and on
 * every page change, then every HEARTBEAT_MS while the tab is visible. When the
 * tab is hidden or closed it says it has left, so it drops off straight away
 * (otherwise it would after about 45 seconds). Skipped for automated browsers.
 * Renders nothing.
 */
export function PresenceBeacon() {
  const page = usePagePath();

  useEffect(() => {
    if (navigator.webdriver) return;
    const id = tabId();
    if (!id) return;

    const send = (body: object) =>
      fetch("/api/presence", { method: "POST", body: JSON.stringify({ id, ...body }), keepalive: true }).catch(() => {});
    const leave = () => {
      const body = JSON.stringify({ id, leave: true });
      if (!navigator.sendBeacon?.("/api/presence", body)) send({ leave: true });
    };

    let timer: number | undefined;
    const start = () => {
      window.clearInterval(timer);
      // Once this check-in has landed, Live Now (if it's showing) reads again, so it counts this tab straight away.
      send({ page }).then(() => window.dispatchEvent(new Event(CHECKED_IN)));
      timer = window.setInterval(() => send({ page }), HEARTBEAT_MS);
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") start();
      else {
        window.clearInterval(timer);
        leave();
      }
    };

    if (document.visibilityState === "visible") start();
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", leave);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", leave);
    };
  }, [page]);

  return null;
}
