import { ChevronDown } from "lucide-react";
import { site } from "@/content/site";
import { cssVars } from "@/lib/css-vars";
import { Icon } from "../icons";
import { NameTuner } from "./NameTuner";

/**
 * Home's first screen: the name on its own (the page's h1), full screen and
 * centred, "tuning in" like a TV channel as the loading screen clears (see
 * NameTuner), with a simple "Scroll" cue at the foot of the screen down to the
 * landing. It runs up behind the transparent header. Neil plans more for this
 * section later.
 */
export function NameHero() {
  return (
    <section
      id="home"
      aria-labelledby="home-name"
      className="relative -mt-header flex min-h-svh flex-col overflow-hidden pt-header"
    >
      <NameTuner name={site.name} />

      {/* A simple cue at the foot of the screen, down to the landing. */}
      <a
        href="#intro"
        className="load-fade absolute inset-x-0 bottom-4 mx-auto flex min-h-11 w-fit flex-col items-center justify-center px-3 hud-label text-xs text-ink-muted transition-colors hover:text-accent"
        style={cssVars({ "--fade-delay": "1200ms" })}
      >
        <span>
          Scroll<span className="sr-only"> to the introduction</span>
        </span>
        <Icon icon={ChevronDown} className="cue-bob" />
      </a>
    </section>
  );
}
