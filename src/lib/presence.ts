import { sections } from "@/content/site";

/**
 * Who is on the site right now, for Home's status section. Shared by the
 * browser (PresenceBeacon checks in, LivePresence reads) and the server
 * (/api/presence).
 *
 * Each open tab makes up a random ID (kept in that tab's sessionStorage only,
 * never a cookie) and checks in every HEARTBEAT_MS while it's visible, saying
 * which page it's on. The server adds the country from Vercel's own location
 * header; no IP address is stored. A tab that hasn't checked in for STALE_MS
 * is no longer counted. Nothing here identifies a person.
 */

/** How often a visible tab checks in. */
export const HEARTBEAT_MS = 20_000;
/** A tab is counted as here until this long after its last check-in (two missed beats, plus slack). */
export const STALE_MS = 45_000;
/** How often the Live Now list refreshes while it's on screen. */
export const POLL_MS = 10_000;
/** The window event PresenceBeacon fires when this tab's check-in has landed. */
export const CHECKED_IN = "np-presence-checked-in";
/** Rows listed before "+N more". */
export const LIST_MAX = 8;

/** What /api/presence answers to a GET. */
export type Presence = {
  count: number;
  /** Most recent first, at most LIST_MAX. */
  visitors: { country: string | null; page: string; you: boolean }[];
};

/** A random tab ID looks like this (crypto.randomUUID). */
export const ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** "/projects" → "Projects"; anything not in the site's sections is "Another page". */
export function pageLabel(path: string): string {
  return sections.find((section) => section.href === path)?.label ?? "Another page";
}

/**
 * This tab's random ID, made on first use and kept in sessionStorage (this tab
 * only; gone when it closes). Null where storage is blocked. Browser only.
 */
export function tabId(): string | null {
  try {
    let id = sessionStorage.getItem("np-presence-id");
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem("np-presence-id", id);
    }
    return id;
  } catch {
    return null;
  }
}
