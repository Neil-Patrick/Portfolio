import { getSiteStatus, type SiteState, type Uptime, type Visitors } from "@/lib/status";
import { ConsoleModule } from "../about/ConsoleModule";
import { CountUp } from "../motion/CountUp";

/**
 * Home's status section: is the site up, how reliably, how fast, and how many
 * people visit. Real data only (see src/lib/status.ts), refreshed every 5
 * minutes; a part whose service isn't connected says so instead of showing
 * numbers. Two console modules in the About page's style: Uptime and Visitors.
 */

const STATE_TEXT: Record<SiteState, { headline: string; status: string }> = {
  up: { headline: "All Systems Operational", status: "Online" },
  degraded: { headline: "Responding Slowly", status: "Degraded" },
  down: { headline: "Site Unreachable", status: "Down" },
  paused: { headline: "Monitoring Paused", status: "Paused" },
  pending: { headline: "Waiting for the First Check", status: "Starting" },
};

/** "99.98%": two decimals, but 100% stays plain. */
const percent = (value: number) => `${value >= 100 ? "100" : value.toFixed(2)}%`;
/** "Dec 1" */
const shortDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** A day's bar: full teal when fully up, amber below 100%, red below 95%, a faint line with no data. */
const barClass = (uptime: number | null) =>
  uptime === null ? "bg-line" : uptime >= 100 ? "bg-accent" : uptime >= 95 ? "bg-status-degraded" : "bg-status-down";

export async function SystemStatus() {
  const { uptime, visitors, checkedAt } = await getSiteStatus();
  const checked = new Date(checkedAt).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Manila",
  });

  return (
    <div className="grid gap-14 lg:grid-cols-2 lg:gap-16" data-system-status>
      <UptimeModule uptime={uptime} checked={checked} />
      <VisitorsModule visitors={visitors} />
    </div>
  );
}

function NotConnected({ what }: { what: string }) {
  return (
    <p className="max-w-prose text-ink-muted" data-not-connected>
      {what} isn&rsquo;t connected yet, so there&rsquo;s nothing to show here for now.
    </p>
  );
}

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="hud-label text-sm text-ink-muted">{label}</dt>
      <dd className="mt-1 font-display text-3xl font-bold tabular-nums sm:text-4xl">{children}</dd>
    </div>
  );
}

function UptimeModule({ uptime, checked }: { uptime: Uptime | null; checked: string }) {
  if (!uptime) {
    return (
      <ConsoleModule title="Uptime" status="Not Connected" level={3}>
        <NotConnected what="Uptime monitoring" />
      </ConsoleModule>
    );
  }
  const { headline, status } = STATE_TEXT[uptime.state];
  const known = uptime.days.filter((day) => day.uptime !== null);
  const dips = known.filter((day) => (day.uptime as number) < 100);
  const dotClass =
    uptime.state === "up" ? "bg-accent" : uptime.state === "down" ? "bg-status-down" : "bg-status-degraded";

  return (
    <ConsoleModule title="Uptime" status={status} live={uptime.state === "up"} level={3}>
      <p className="flex items-center gap-3 font-display text-2xl font-bold sm:text-3xl" data-site-state={uptime.state}>
        <span aria-hidden className={`size-3 shrink-0 rounded-full ${dotClass} ${uptime.state === "up" ? "status-glow" : ""}`} />
        {headline}
      </p>
      <p className="mt-2 text-sm text-ink-muted">
        Checked every 5 minutes by UptimeRobot. Updated {checked} (Philippine time).
      </p>

      <dl className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-3">
        <Stat label="Last 30 Days">{percent(uptime.last30)}</Stat>
        <Stat label="Last 90 Days">{percent(uptime.last90)}</Stat>
        <Stat label="Response">
          {uptime.responseMs === null ? "–" : (
            <>
              {uptime.responseMs}
              <span className="ml-1 text-lg text-ink-muted">ms</span>
            </>
          )}
        </Stat>
      </dl>

      {/* One bar per day, oldest first. The picture is summed up in its label and in the line under it. */}
      <div className="mt-8">
        <div
          role="img"
          aria-label={`Uptime for each of the last ${uptime.days.length} days: ${
            dips.length
              ? `${dips.length} with some downtime, the rest fully up`
              : known.length === 1
                ? "fully up on the 1 day with data so far"
                : `fully up on all ${known.length} days with data`
          }.`}
          className="flex h-10 items-stretch gap-[3px]"
          data-uptime-strip
        >
          {uptime.days.map((day, i) => (
            <span key={day.date} className="status-bar group relative flex-1">
              <span className={`block size-full rounded-[1px] ${barClass(day.uptime)}`} />
              {/* Hover detail for mouse users; the same facts are in the line below. */}
              <span
                aria-hidden
                className={`status-tip pointer-events-none absolute bottom-full mb-2 bg-canvas/95 px-2 py-1 text-xs whitespace-nowrap tabular-nums ${
                  // Near either end it lines up with that end, so it never runs off the strip.
                  i < 4 ? "left-0" : i >= uptime.days.length - 4 ? "right-0" : "left-1/2 -translate-x-1/2"
                }`}
              >
                {shortDate(day.date)}: {day.uptime === null ? "No data" : percent(day.uptime)}
              </span>
            </span>
          ))}
        </div>
        <div aria-hidden className="mt-2 flex justify-between hud-label text-xs text-ink-muted">
          <span>{uptime.days.length} Days Ago</span>
          <span>Today</span>
        </div>
        <p className="mt-3 text-sm text-ink-muted" data-uptime-dips>
          {dips.length
            ? `Downtime on ${dips.map((day) => `${shortDate(day.date)} (${percent(day.uptime as number)} up)`).join(", ")}.`
            : known.length
              ? "No downtime recorded in this period."
              : "No full days recorded yet."}
        </p>
      </div>
    </ConsoleModule>
  );
}

function VisitorsModule({ visitors }: { visitors: Visitors | null }) {
  return (
    <ConsoleModule title="Visitors" status={visitors ? "Counting" : "Not Connected"} live={Boolean(visitors)} level={3}>
      {visitors ? (
        <>
          <dl className="grid grid-cols-2 gap-6 sm:grid-cols-3" data-visitor-counts>
            <Stat label="Today">
              <CountUp value={visitors.today} />
            </Stat>
            <Stat label="This Month">
              <CountUp value={visitors.month} />
            </Stat>
            <Stat label="All Time">
              <CountUp value={visitors.total} />
            </Stat>
          </dl>
          <p className="mt-8 max-w-prose text-sm text-ink-muted">
            One visitor is one person on one day, counted without cookies. No IP addresses are stored, and automated
            browsers aren&rsquo;t counted. Updated every 5 minutes.
          </p>
        </>
      ) : (
        <NotConnected what="The visitor counter" />
      )}
    </ConsoleModule>
  );
}
