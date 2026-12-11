import { certifications, featuredCertification } from "@/content/credentials";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
import { skillGroups } from "@/content/skills";
import { cssVars } from "@/lib/css-vars";
import { IntroController } from "./IntroController";
import { IntroLogo } from "./IntroLogo";

/** The system check reports real counts from the content files. */
const checks = [
  { label: "Projects", value: `${projects.length}`, status: "Found" },
  {
    label: "Certifications",
    // "Verified" holds because only badges with a Credly verification link are counted.
    value: `${[featuredCertification, ...certifications].filter((cert) => cert.url).length}`,
    status: "Verified",
  },
  { label: "Technologies", value: `${skillGroups.flatMap((group) => group.skills).length}`, status: "Loaded" },
];

/** Dotted leader between a label and its value. */
const leader = <span className="min-w-4 flex-1 border-b border-dotted border-line-strong" />;

/**
 * The home page's cyberpunk loading screen. An inline script in the root
 * layout's <head> decides before first paint whether it plays (every full load
 * of Home, motion allowed; src/lib/intro.ts), so the page never
 * flashes first. Rendered by the root layout, first in <body> and outside the
 * page transition (whose fade would hide it until JavaScript loads). The look and timeline
 * are CSS (globals.css, "Loading screen"), one act after a CRT power-on: the
 * NP logo, centred and large, traces in letter by letter and ignites while the
 * data prints at the bottom-left (the progress bar, a system check with real
 * numbers); "Access Granted" lands as the logo glitches and its sparkle spins
 * in, then a CRT power-off squashes the screen into a bright line and a dot,
 * like a TV switching off, and reveals the landing. IntroController handles skipping and preloading and the
 * handoff. It lasts about 3.5 seconds, or until a click or key.
 * Decorative for assistive tech: everything here is also on the page.
 */
export function IntroLoader() {
  return (
    <>
      <div aria-hidden className="intro" data-intro-overlay>
        <div className="intro-roll" />
        {/* Three rows: the status line at the top, the logo centred in the space between, the data block at the bottom-left. */}
        <div className="intro-screen relative z-1 grid h-full grid-rows-[auto_1fr_auto] gap-4 px-6 py-8 sm:px-12 sm:py-10">
          <p data-intro-status className="flex items-center gap-2 self-start hud-label text-xs text-ink-muted sm:text-sm">
            Establishing Connection
            <span className="boot-cursor inline-block h-3.5 w-2 bg-accent" />
          </p>

          {/* The NP logo, centred and large, tracing in while the data prints. */}
          <div className="pointer-events-none grid min-h-0 place-items-center">
            <IntroLogo />
          </div>

          <div data-intro-readout className="w-full max-w-sm">
            <div className="flex items-center gap-3 hud-label text-xs text-ink-muted sm:text-sm">
              <span className="shrink-0">Loading Portfolio</span>
              <span className="relative h-1.5 flex-1 bg-line">
                <span
                  className="boot-fill absolute inset-0 bg-accent"
                  style={cssVars({ "--fill-delay": "300ms", "--fill-duration": "1400ms" })}
                />
              </span>
              <span className="shrink-0 text-accent tabular-nums">
                <span
                  className="boot-count"
                  style={cssVars({ "--to": 100, "--count-delay": "300ms", "--count-duration": "1400ms" })}
                />
                %
              </span>
            </div>

            <dl className="mt-4 grid gap-1.5" style={cssVars({ "--row-start": "400ms", "--row-step": "240ms" })}>
              {checks.map((check, i) => (
                <div key={check.label} className="boot-row flex items-baseline gap-3" style={cssVars({ "--i": i })}>
                  <dt className="flex flex-1 items-baseline gap-3 hud-label text-xs text-ink-muted sm:text-sm">
                    {check.label}
                    {leader}
                  </dt>
                  <dd className="hud-label text-xs text-accent tabular-nums sm:text-sm">
                    <span className="boot-count" style={cssVars({ "--to": check.value })} /> {check.status}
                  </dd>
                </div>
              ))}
              <div className="boot-row flex items-baseline gap-3" style={cssVars({ "--i": checks.length })}>
                <dt className="flex flex-1 items-baseline gap-3 hud-label text-xs text-ink-muted sm:text-sm">
                  Status
                  {leader}
                </dt>
                <dd className="hud-label text-xs text-accent sm:text-sm">{site.availability}</dd>
              </div>
              {/* Real: IntroController preloads the heavy parts meanwhile and flips this to "Ready". */}
              <div className="boot-row flex items-baseline gap-3" style={cssVars({ "--i": checks.length + 1 })}>
                <dt className="flex flex-1 items-baseline gap-3 hud-label text-xs text-ink-muted sm:text-sm">
                  Assets
                  {leader}
                </dt>
                <dd data-intro-assets className="hud-label text-xs text-accent sm:text-sm">
                  Loading
                </dd>
              </div>
            </dl>

            <p className="intro-granted mt-4 font-display text-xl font-bold tracking-widest text-accent uppercase sm:text-2xl">
              Access Granted
            </p>
          </div>
        </div>
      </div>
      <IntroController />
    </>
  );
}
