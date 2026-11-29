import { Download } from "lucide-react";
import type { Metadata } from "next";
import { AboutConsole } from "@/components/about/AboutConsole";
import { ConsoleModule } from "@/components/about/ConsoleModule";
import { EducationTrace } from "@/components/about/EducationTrace";
import { SpotifyModule } from "@/components/about/SpotifyModule";
import { CareerTimeline } from "@/components/CareerTimeline";
import { Icon } from "@/components/icons";
import { GitHubAchievements } from "@/components/GitHubAchievements";
import { GitHubActivity } from "@/components/GitHubActivity";
import { Reveal, RevealItem } from "@/components/motion/Reveal";
import { PhotoReveal } from "@/components/PhotoReveal";
import { Screen, SectionPage } from "@/components/SectionPage";
import { certifications, education, featuredCertification, formatMonth } from "@/content/credentials";
import { projects } from "@/content/projects";
import { getSection, site } from "@/content/site";
import { buildTimeline } from "@/lib/timeline";

const section = getSection("about");
const timeline = buildTimeline();
/** The timeline module's readout, counted from the content files. */
const timelineStatus = `${certifications.length + 1} Certifications, ${projects.length} Projects`;

export const metadata: Metadata = { title: section.label };

const degree = education[0];

/** Quick facts, all taken from the content files. */
const facts = [
  { label: "Based In", value: degree.location },
  // A short form of the degree and school (the full names are in Education below).
  { label: "Studying", value: "BS Computer Science, Intelligent Systems, LSPU – San Pablo City Campus" },
  { label: "Graduating", value: "2027 (expected)" },
  { label: "Heading Toward", value: "Data and AI" },
  {
    label: "Latest Certification",
    value: `${featuredCertification.name} (${formatMonth(featuredCertification.date)})`,
  },
];

/** Screens after the opening one: the console (screen 2) and Spotify (screen 3). */
const screens = (
  <>
    {/* Screen 2, the console: one HUD module at a time, picked by tab (or the URL hash). */}
    <Screen>
      <AboutConsole
        panels={[
          {
            id: "education",
            label: "Education",
            content: (
              <ConsoleModule title="Education" status={`${education.length} Records`}>
                <EducationTrace />
              </ConsoleModule>
            ),
          },
          {
            id: "career-timeline",
            label: "Career Timeline",
            content: (
              <ConsoleModule title="Career Timeline" status={timelineStatus}>
                <CareerTimeline points={timeline} />
              </ConsoleModule>
            ),
          },
          {
            id: "github",
            label: "GitHub Activity",
            content: (
              <ConsoleModule title="GitHub Activity" status="Synced Hourly" live>
                <div className="grid gap-6">
                  <GitHubActivity />
                  <GitHubAchievements />
                </div>
              </ConsoleModule>
            ),
          },
        ]}
      />
    </Screen>

    {/* Screen 3, Spotify on its own: the radio tuner (if Spotify isn't set up, it and its screen are gone). */}
    <Screen>
      <SpotifyModule />
    </Screen>
  </>
);

/**
 * Download CV, under the About text. A real download once site.cv.href is set;
 * until then a clearly marked placeholder in the same shape (dashed, muted, not a link).
 */
function CvDownload() {
  const { href, fileName } = site.cv;
  if (href) {
    return (
      // The glow sits on a wrapper: the notch (clip-path) would cut it off the link itself.
      <span className="glow-accent inline-flex">
        <a href={href} download={fileName} className="btn-primary inline-flex min-h-11 items-center gap-2 px-6 py-2 hud-label text-base [--nudge:0_2px]">
          <Icon icon={Download} />
          Download CV
          <span className="text-sm opacity-75">PDF</span>
        </a>
      </span>
    );
  }
  // [CV placeholder] Shown until the PDF is added (see site.cv).
  return (
    <p data-cv-placeholder className="flex flex-wrap items-center gap-3">
      <span
        aria-disabled="true"
        className="hud-notch inline-flex min-h-11 items-center gap-2 border border-dashed border-line-strong px-6 py-2 hud-label text-base text-ink-muted"
      >
        <Icon icon={Download} />
        Download CV
      </span>
      <span className="hud-label text-sm text-ink-muted">Coming Soon</span>
    </p>
  );
}

export default function AboutPage() {
  return (
    <>
      <SectionPage section={section} after={screens}>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] xl:gap-20">
          <div className="max-w-prose space-y-5 text-lg">
            {site.about.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <div className="pt-4">
              <CvDownload />
            </div>
          </div>

          {/* Profile column: the portrait in its own hologram card, then At a Glance, open (no panel)
              on a hairline rail, caps field labels over values, printing in one by one. */}
          <aside aria-labelledby="at-a-glance" className="self-start">
            <div className="mx-auto mb-10 max-w-sm lg:max-w-none">
              <PhotoReveal sizes="(min-width: 1024px) 19rem, 90vw" />
            </div>
            <div className="border-l border-line pl-6">
              <h2 id="at-a-glance" className="mb-5 hud-label text-lg text-ink">
                At a Glance
              </h2>
              <Reveal as="dl" className="grid gap-5">
                {facts.map((fact) => (
                  <RevealItem key={fact.label} from="left" className="hover-tick [--tick-x:calc(-1.5rem-1px)]">
                    <dt data-label className="hud-label text-sm text-ink-muted">{fact.label}</dt>
                    <dd className="mt-0.5 font-display text-xl leading-snug font-semibold text-ink">
                      {fact.value}
                    </dd>
                  </RevealItem>
                ))}
              </Reveal>
            </div>
          </aside>
        </div>
      </SectionPage>
    </>
  );
}
