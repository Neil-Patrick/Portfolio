"use client";

import { usePathname } from "next/navigation";

/**
 * The current page's path, the same on the server and in the browser.
 *
 * Use this instead of `usePathname()` for anything rendered from the root
 * layout. On Vercel, Home is prerendered under the path "/index", so during
 * that prerender `usePathname()` returns "/index", while in the browser it
 * returns "/". Anything that checks `pathname === "/"` then renders differently
 * on each side, and the hydration mismatch makes React re-render the whole page,
 * which wipes the loading screen's start mark (data-intro on <html>). Locally,
 * Home prerenders as "/", so this never shows up in development or `next start`.
 */
export function usePagePath() {
  const pathname = usePathname();
  return pathname === "/index" ? "/" : pathname;
}
