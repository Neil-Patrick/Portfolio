import { ArrowDown } from "lucide-react";
import { site } from "@/content/site";
import { cssVars } from "@/lib/css-vars";
import { Icon } from "../icons";
import { NameTuner } from "./NameTuner";

/**
 * Home's first screen: the name on its own (the page's h1), full screen and
 * centred, "tuning in" like a TV channel as the loading screen clears (see
 * NameTuner), and the Explore button down to the landing, labelled like a
 * channel. It runs up behind the transparent header. Neil plans more for this
 * section later.
 */
export function NameHero() {
  return (
    <section
      id="home"
      aria-labelledby="home-name"
      className="relative -mt-header flex min-h-svh flex-col overflow-hidden pt-header"
    >
      <NameTuner name={site.name}>
        {/* Explore: on to the landing below. A channel tag; on hover or focus the label flickers and a scan band sweeps it. */}
        <a
          href="#intro"
          className="tv-explore load-fade group relative mt-10 inline-flex min-h-11 items-center gap-3 overflow-hidden border border-line-strong py-2 pr-6 pl-4 hud-label text-base transition-colors hover:border-accent hover:text-accent focus-visible:-outline-offset-4"
          style={cssVars({ "--fade-delay": "1000ms" })}
        >
          <span aria-hidden className="tv-explore-sweep pointer-events-none absolute inset-0" />
          <span aria-hidden className="text-xs text-ink-muted">
            CH 01
          </span>
          <span aria-hidden className="h-4 w-px bg-line-strong" />
          <span className="tv-explore-label">Explore</span>
          <Icon icon={ArrowDown} className="transition-transform group-hover:translate-y-0.5" />
        </a>
      </NameTuner>
    </section>
  );
}
