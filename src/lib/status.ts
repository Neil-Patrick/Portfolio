import { cacheLife } from "next/cache";

/**
 * The data behind Home's status section, fetched on the server only (the keys
 * never reach the browser) and cached for 5 minutes, so the outside services
 * are asked at most every few minutes however many people visit.
 *
 * - Live status: UptimeRobot checks https://pajadan.is-a.dev every 5 minutes;
 *   this reads its latest state and response time with a read-only key
 *   (UPTIMEROBOT_API_KEY). How long the site has run is counted in the browser
 *   from `site.launched` (RunningTime.tsx), so it needs no service.
 * - Visitors: counted by /api/visit into Upstash Redis (KV_REST_API_URL,
 *   KV_REST_API_TOKEN). A visitor is one person on one day: no cookies, and
 *   the IP address is never stored (see src/app/api/visit/route.ts). Who is on
 *   the site right now is a separate, uncached feed: /api/presence.
 *
 * Days are Philippine days (UTC+8, no daylight saving). When a service isn't
 * set up or doesn't answer, its part is null and the section says so; it
 * never shows made-up numbers.
 */

/** Philippine time, UTC+8. */
const OFFSET_MS = 8 * 60 * 60 * 1000;

/** "2026-12-03": the Philippine date of a moment. */
export const dayKey = (ms: number) => new Date(ms + OFFSET_MS).toISOString().slice(0, 10);
/** "2026-12": the Philippine month of a moment. */
export const monthKey = (ms: number) => dayKey(ms).slice(0, 7);

/** Redis keys, shared with the counter (src/app/api/visit/route.ts). */
export const visitorKeys = {
  day: (ms: number) => `visitors:day:${dayKey(ms)}`,
  month: (ms: number) => `visits:month:${monthKey(ms)}`,
  total: "visits:total",
};

/** User agents that are never counted (crawlers, monitors, scripts), shared by /api/visit and /api/presence. */
export const BOT_AGENTS =
  /bot|crawl|spider|slurp|bing|facebookexternalhit|embedly|preview|headless|lighthouse|pingdom|uptimerobot|curl|wget|python|axios|node-fetch|go-http/i;

export type SiteState = "up" | "degraded" | "down" | "paused" | "pending";

export type Uptime = {
  state: SiteState;
  /** Average response time in ms over the recent checks, or null if none yet. */
  responseMs: number | null;
};

export type Visitors = { today: number; month: number; total: number };

export type SiteStatus = {
  uptime: Uptime | null;
  visitors: Visitors | null;
  /** When this snapshot was taken (UTC ms). */
  checkedAt: number;
};

/** UptimeRobot's monitor states: 0 paused, 1 not checked yet, 2 up, 8 seems down, 9 down. */
const STATES: Record<number, SiteState> = { 0: "paused", 1: "pending", 2: "up", 8: "degraded", 9: "down" };

type Monitor = {
  status: number;
  average_response_time?: string | number;
  response_times?: { value: number }[];
};

async function getUptime(): Promise<Uptime | null> {
  const key = process.env.UPTIMEROBOT_API_KEY;
  if (!key) return null;
  try {
    const response = await fetch("https://api.uptimerobot.com/v2/getMonitors", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ api_key: key, format: "json", response_times: "1", response_times_limit: "24" }),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = (await response.json()) as { stat: string; monitors?: Monitor[]; error?: { message?: string } };
    const monitor = data.monitors?.[0];
    if (data.stat !== "ok" || !monitor) throw new Error(data.error?.message ?? "no monitor");

    const times = monitor.response_times?.map((t) => t.value) ?? [];
    const average = Number(monitor.average_response_time);
    const responseMs = Number.isFinite(average) && average > 0
      ? Math.round(average)
      : times.length
        ? Math.round(times.reduce((a, b) => a + b, 0) / times.length)
        : null;
    return { state: STATES[monitor.status] ?? "pending", responseMs };
  } catch (error) {
    console.warn("[status] uptime unavailable:", (error as Error).message);
    return null;
  }
}

/** Run Redis commands through Upstash's REST API in one round trip. */
export async function redis(commands: (string | number)[][]): Promise<unknown[] | null> {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  const response = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Upstash HTTP ${response.status}`);
  const results = (await response.json()) as { result?: unknown; error?: string }[];
  const failed = results.find((r) => r.error);
  if (failed) throw new Error(`Upstash: ${failed.error}`);
  return results.map((r) => r.result);
}

async function getVisitors(now: number): Promise<Visitors | null> {
  try {
    const results = await redis([
      ["PFCOUNT", visitorKeys.day(now)],
      ["GET", visitorKeys.month(now)],
      ["GET", visitorKeys.total],
    ]);
    if (!results) return null;
    const [today, month, total] = results.map((value) => Number(value ?? 0));
    return { today, month, total };
  } catch (error) {
    console.warn("[status] visitors unavailable:", (error as Error).message);
    return null;
  }
}

export async function getSiteStatus(): Promise<SiteStatus> {
  "use cache";
  // 5 minutes: long enough to stay in the prerendered page shell (under 5 minutes of `stale` would not).
  cacheLife({ stale: 300, revalidate: 300, expire: 3600 });

  const now = Date.now();
  const [uptime, visitors] = await Promise.all([getUptime(), getVisitors(now)]);
  return { uptime, visitors, checkedAt: now };
}
