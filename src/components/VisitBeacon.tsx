"use client";

import { useEffect } from "react";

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
