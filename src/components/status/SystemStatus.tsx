import { site } from "@/content/site";
import { getSiteStatus, type SiteState, type Uptime, type Visitors } from "@/lib/status";
import { ConsoleModule } from "../about/ConsoleModule";
import { CountUp } from "../motion/CountUp";
import { LivePresence } from "./LivePresence";
import { RunningTime } from "./RunningTime";

/**
 * Home's status section: how long the site has been running (counted from the
 * first commit) with a one-line live check, and who visits: who's here now,
 * and how many people came today, this month and in all. Real data only (see
 * src/lib/status.ts and src/lib/presence.ts); a part whose service isn't
 * connected says so instead of showing numbers. Two console modules in the
 * About page's style: Uptime and Visitors.
 */

const STATE_TEXT: Record<SiteState, string> = {
  up: "Online",
  degraded: "Responding Slowly",
  down: "Down",
  paused: "Monitoring Paused",
  pending: "Starting",
};

/** "17 Nov 2026", in Philippine time. */
const launchDate = new Date(site.launched).toLocaleDateString("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Manila",
});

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
  const dotClass = !uptime
    ? "bg-line-strong"
    : uptime.state === "up"
      ? "status-glow bg-accent"
      : uptime.state === "down"
        ? "bg-status-down"
        : "bg-status-degraded";

  return (
    <ConsoleModule title="Uptime" status={uptime ? STATE_TEXT[uptime.state] : "Running"} live={!uptime || uptime.state === "up"} level={3}>
      <p className="hud-label text-sm text-ink-muted">Running For</p>
      <div className="mt-1">
        <RunningTime since={site.launched} />
      </div>
      <p className="mt-2 text-sm text-ink-muted">Counted from the first commit, on {launchDate}.</p>

      {/* The live check: one line from UptimeRobot. */}
      <p className="mt-8 flex items-center gap-3 border-t border-line pt-4 text-sm" data-site-state={uptime?.state ?? "unknown"}>
        <span aria-hidden className={`size-2.5 shrink-0 rounded-full ${dotClass}`} />
        {uptime ? (
          <span>
            <span className="font-semibold">{STATE_TEXT[uptime.state]}</span>
            <span className="text-ink-muted">
              {uptime.responseMs !== null && <>, {uptime.responseMs} ms response</>}, checked {checked} (Philippine time) by
              UptimeRobot
            </span>
          </span>
        ) : (
          <span className="text-ink-muted" data-not-connected>
            Live status checks aren&rsquo;t connected yet.
          </span>
        )}
      </p>
    </ConsoleModule>
  );
}

function VisitorsModule({ visitors }: { visitors: Visitors | null }) {
  return (
    <ConsoleModule title="Visitors" status={visitors ? "Counting" : "Not Connected"} live={Boolean(visitors)} level={3}>
      {visitors ? (
        <>
          <LivePresence />
          <dl className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-3" data-visitor-counts>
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
            Live Now shows who has the site open, with only their country and page, and refreshes every 10 seconds. The
            totals count one visitor as one person on one day and update every 5 minutes. No cookies, no stored IP
            addresses, and automated browsers aren&rsquo;t counted.
          </p>
        </>
      ) : (
        <NotConnected what="The visitor counter" />
      )}
    </ConsoleModule>
  );
}
