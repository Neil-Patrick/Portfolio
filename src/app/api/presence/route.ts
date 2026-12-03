import { ID_PATTERN, LIST_MAX, pageLabel, STALE_MS, type Presence } from "@/lib/presence";
import { BOT_AGENTS, redis } from "@/lib/status";

/**
 * Live presence for Home's status section (see src/lib/presence.ts).
 *
 * POST, from PresenceBeacon: `{ id, page }` checks a tab in, `{ id, leave: true }`
 * takes it off at once (sent when the tab closes or is hidden). Always 204.
 * GET, from LivePresence: how many tabs are here and, for the latest few,
 * their country and page. `?me=<id>` marks the caller's own row.
 *
 * Storage: a sorted set of tab IDs scored by their last check-in, and one
 * short-lived key per tab holding only `{ country, page }`. Entries older than
 * STALE_MS are dropped on every call. Keys are prefixed by deployment
 * (production, preview, local), so testing on a laptop never shows on the
 * live site.
 */

/** Never keep more than this many tabs (a cap against anyone flooding it with made-up IDs). */
const MAX_TABS = 200;

const prefix = `presence:${process.env.VERCEL_ENV ?? "local"}`;
const SEEN = `${prefix}:seen`;
const tabKey = (id: string) => `${prefix}:tab:${id}`;

const done = () => new Response(null, { status: 204 });

/** "PH" → "Philippines"; null when Vercel didn't say (local development) or the code isn't a region. */
function countryName(code: string | null): string | null {
  if (!code || !/^[A-Z]{2}$/.test(code)) return null;
  try {
    const name = new Intl.DisplayNames(["en"], { type: "region" }).of(code);
    return name && name !== code ? name : null;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const agent = request.headers.get("user-agent") ?? "";
  const site = request.headers.get("sec-fetch-site");
  if (!agent || BOT_AGENTS.test(agent) || (site && site !== "same-origin")) return done();

  let body: { id?: unknown; page?: unknown; leave?: unknown };
  try {
    // sendBeacon posts text, so read text and parse it either way.
    body = JSON.parse(await request.text());
  } catch {
    return done();
  }
  const id = typeof body.id === "string" && ID_PATTERN.test(body.id) ? body.id : null;
  if (!id) return done();

  try {
    if (body.leave === true) {
      await redis([["ZREM", SEEN, id], ["DEL", tabKey(id)]]);
      return done();
    }
    const path = typeof body.page === "string" && body.page.startsWith("/") ? body.page.slice(0, 64) : "/";
    const now = Date.now();
    const info = JSON.stringify({ country: request.headers.get("x-vercel-ip-country"), page: pageLabel(path) });
    await redis([
      ["ZADD", SEEN, now, id],
      ["SET", tabKey(id), info, "PX", STALE_MS],
      ["ZREMRANGEBYSCORE", SEEN, "-inf", now - STALE_MS],
      ["ZREMRANGEBYRANK", SEEN, 0, -(MAX_TABS + 1)],
    ]);
  } catch (error) {
    console.warn("[presence] check-in failed:", (error as Error).message);
  }
  return done();
}

export async function GET(request: Request) {
  const me = new URL(request.url).searchParams.get("me");
  const headers = { "Cache-Control": "no-store" };
  try {
    const now = Date.now();
    const first = await redis([
      ["ZREMRANGEBYSCORE", SEEN, "-inf", now - STALE_MS],
      ["ZCARD", SEEN],
      ["ZRANGE", SEEN, 0, LIST_MAX - 1, "REV"],
    ]);
    if (!first) return Response.json({ error: "not connected" }, { status: 503, headers });
    const count = Number(first[1] ?? 0);
    const ids = (first[2] as string[] | null) ?? [];
    const infos = ids.length ? ((await redis([["MGET", ...ids.map(tabKey)]]))?.[0] as (string | null)[]) : [];

    const visitors = ids.map((id, i) => {
      let info: { country?: string | null; page?: string } = {};
      try {
        info = JSON.parse(infos[i] ?? "{}");
      } catch {}
      return { country: countryName(info.country ?? null), page: info.page ?? "Home", you: id === me };
    });
    return Response.json({ count, visitors } satisfies Presence, { headers });
  } catch (error) {
    console.warn("[presence] read failed:", (error as Error).message);
    return Response.json({ error: "unavailable" }, { status: 503, headers });
  }
}
