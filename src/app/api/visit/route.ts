import { redis, visitorKeys } from "@/lib/status";

/**
 * Counts a visitor for Home's status section. The browser calls it once per
 * visit (once per tab session, see VisitBeacon), so crawlers that don't run
 * JavaScript never count, and known bots are turned away here too.
 *
 * Privacy: the visitor's IP address and browser are mixed with today's date
 * and a secret (VISITOR_SALT) into a one-way hash; only that hash goes into a
 * Redis HyperLogLog (which keeps a count, not the hashes themselves), and the
 * IP is never stored. The hash changes every day, so nobody can be followed
 * from one day to the next. A visitor is one person on one day: the first
 * count of the day also adds one to the month's and the all-time visits.
 *
 * Only the live site counts (Vercel's production deployment): local
 * development and preview deployments share the same database, and their
 * visits are the developer's own, so they're never counted.
 *
 * Always answers 204 with no body, counted or not, so it tells callers nothing.
 */

const BOTS = /bot|crawl|spider|slurp|bing|facebookexternalhit|embedly|preview|headless|lighthouse|pingdom|uptimerobot|curl|wget|python|axios|node-fetch|go-http/i;
/** Daily visitor keys are kept for 90 days. */
const DAY_TTL = 90 * 24 * 60 * 60;
/** The same visitor is counted at most once per 30 minutes (stops repeated calls). */
const LOCK_TTL = 30 * 60;

const done = () => new Response(null, { status: 204 });

async function hash(text: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function POST(request: Request) {
  if (process.env.VERCEL_ENV !== "production") return done();
  const salt = process.env.VISITOR_SALT;
  const agent = request.headers.get("user-agent") ?? "";
  // Only from the site's own pages, and never from bots.
  const site = request.headers.get("sec-fetch-site");
  if (!salt || !agent || BOTS.test(agent) || (site && site !== "same-origin")) return done();

  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || request.headers.get("x-real-ip") || "unknown";
  const now = Date.now();
  const day = visitorKeys.day(now);
  const id = await hash(`${salt}|${day}|${ip}|${agent}`);

  try {
    const lock = await redis([["SET", `visit:lock:${id}`, "1", "NX", "EX", LOCK_TTL]]);
    if (!lock || lock[0] !== "OK") return done();
    const added = await redis([
      ["PFADD", day, id],
      ["EXPIRE", day, DAY_TTL],
    ]);
    if (added?.[0] === 1) {
      await redis([
        ["INCR", visitorKeys.month(now)],
        ["INCR", visitorKeys.total],
      ]);
    }
  } catch (error) {
    console.warn("[visit] not counted:", (error as Error).message);
  }
  return done();
}
