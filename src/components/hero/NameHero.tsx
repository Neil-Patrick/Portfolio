import { ArrowDown } from "lucide-react";
import { site } from "@/content/site";
import { cssVars } from "@/lib/css-vars";
import { Icon } from "../icons";
import { NameTuner } from "./NameTuner";

/** The dial's 24 bezel ticks ([x1, y1, x2, y2] on a 100 box), the first at 12 o'clock; every sixth is longer. */
const DIAL_TICKS = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
  const [outer, inner] = [42, i % 6 === 0 ? 35 : 38];
  return [50 + outer * Math.cos(a), 50 + outer * Math.sin(a), 50 + inner * Math.cos(a), 50 + inner * Math.sin(a)].map(
    (n) => Math.round(n * 100) / 100,
  );
});

/**
 * Home's first screen: the name on its own (the page's h1), full screen and
 * centred, "tuning in" like a TV channel as the loading screen clears (see
 * NameTuner), and Explore below it as a tuning dial (a knob whose ticks turn
 * a notch on hover), the link down to the landing. It runs up
 * behind the transparent header. Neil plans more for this section later.
 */
export function NameHero() {
  return (
    <section
      id="home"
      aria-labelledby="home-name"
      className="relative -mt-header flex min-h-svh flex-col overflow-hidden pt-header"
    >
      <NameTuner name={site.name}>
        {/* Explore, as a tuning dial: a knob with tick marks and a down arrow, "Explore" under it.
            Hover or focus turns the ticks a notch like changing the channel; pressing turns it further. */}
        <a
          href="#intro"
          className="tuning-dial load-fade group mt-10 flex flex-col items-center gap-3 rounded-full focus-visible:outline-offset-8"
          style={cssVars({ "--fade-delay": "1000ms" })}
        >
          <span aria-hidden className="relative grid size-20 place-items-center sm:size-24">
            <svg viewBox="0 0 100 100" className="absolute inset-0 size-full overflow-visible">
              {/* The bezel: a hairline ring with ticks, the teal one marking the channel. Turns on hover. */}
              <g className="tuning-dial-ticks">
                <circle cx={50} cy={50} r={47} className="fill-none stroke-line-strong" strokeWidth={1} />
                {DIAL_TICKS.map(([x1, y1, x2, y2], i) => (
                  <line
                    key={i}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    strokeWidth={i === 0 ? 2.5 : 1.25}
                    strokeLinecap="round"
                    className={i === 0 ? "stroke-accent" : i % 6 === 0 ? "stroke-ink-muted" : "stroke-line-strong"}
                  />
                ))}
              </g>
              {/* The knob. */}
              <circle cx={50} cy={50} r={30} className="tuning-dial-knob fill-surface stroke-line-strong" strokeWidth={1} />
            </svg>
            <Icon icon={ArrowDown} className="tuning-dial-arrow relative text-ink" />
          </span>
          <span className="hud-label text-sm text-ink-muted transition-colors group-hover:text-accent group-focus-visible:text-accent">
            Explore
          </span>
        </a>
      </NameTuner>
    </section>
  );
}
