import { site } from "@/content/site";
import { getSiteStatus, type SiteState, type Uptime, type Visitors } from "@/lib/status";
import { ConsoleModule } from "../about/ConsoleModule";
import { CountUp } from "../motion/CountUp";
import { LivePresence } from "./LivePresence";
import { RunningTime } from "./RunningTime";

/**
 * Home's status section: how long the site has been running (counted from the
 * first commit; UptimeRobot's latest check is the header readout), and who visits: who's here now,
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

export async function SystemStatus() {
  const { uptime, visitors } = await getSiteStatus();

  return (
    <div className="grid gap-14 lg:grid-cols-2 lg:gap-16" data-system-status>
      <UptimeModule uptime={uptime} />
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

/** The header's readout is UptimeRobot's latest check ("Online", "Down"...), or "Running" if it isn't connected. */
function UptimeModule({ uptime }: { uptime: Uptime | null }) {
  return (
    <ConsoleModule title="Uptime" status={uptime ? STATE_TEXT[uptime.state] : "Running"} live={!uptime || uptime.state === "up"} level={3}>
      <div data-site-state={uptime?.state ?? "unknown"}>
        <p className="hud-label text-sm text-ink-muted">Running For</p>
        <div className="mt-1">
          <RunningTime since={site.launched} />
        </div>
        <p className="mt-2 text-sm text-ink-muted">Portfolio online since {site.portfolioSince}</p>
      </div>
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
        </>
      ) : (
        <NotConnected what="The visitor counter" />
      )}
    </ConsoleModule>
  );
}
