import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Landing } from "@/components/hero/Landing";
import { NameHero } from "@/components/hero/NameHero";
import { HoverVideo } from "@/components/HoverVideo";
import { Icon } from "@/components/icons";
import { ProjectCarousel } from "@/components/ProjectCarousel";
import { ScanImage } from "@/components/ScanImage";
import { SystemStatus } from "@/components/status/SystemStatus";
import { Section } from "@/components/Section";
import { TechIcon } from "@/components/TechIcon";
import { projects, type Project } from "@/content/projects";
import { getSection } from "@/content/site";
import { techIcons } from "@/content/tech";
import { isSkill } from "@/lib/skill-usage";

/**
 * Up to six logos for a project preview card: technologies that have a real logo,
 * each logo shown once (React and React Native share one). Glyph-only names are
 * skipped; they say nothing at this size and the full stack is on the Projects page.
 */
function previewLogos(stack: string[]) {
  const seen = new Set<string>();
  return stack
    .filter((tool) => {
      const icon = techIcons[tool];
      if (!isSkill(tool) || !icon) return false;
      // React Native ships as its own file but draws the same atom as React.
      const key = tool === "React" || tool === "React Native" ? "react" : typeof icon.src === "string" ? icon.src : icon.src.src;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 6);
}

const projectsSection = getSection("projects");

/**
 * One project as a carousel slide: its screenshot (scan-wipes in when first
 * seen, zooms on hover) beside the name, summary and technology logos on wide
 * screens, stacked on phones. The whole card links to the project on the
 * Projects page.
 */
function ProjectCard({ project }: { project: Project }) {
  const thumbnail = project.images?.[0];
  return (
    <Link
      href={`/projects#${project.id}`}
      draggable={false}
      className="project-card group hud-notch hud-notch-edge flex h-full flex-col border border-line-strong bg-surface/80 transition-colors hover:border-accent hover:[--edge:var(--color-accent)] focus-visible:-outline-offset-4 lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
    >
      {thumbnail && (
        <span className="relative block aspect-video border-b border-line lg:border-r lg:border-b-0">
          <ScanImage src={thumbnail.src} alt={thumbnail.alt} sizes="(min-width: 64rem) 48vw, 85vw" amount={0.02} />
          {/* A short demo loop plays over the screenshot while the card is hovered or focused. */}
          {project.video && <HoverVideo {...project.video.preview} />}
          {/* Slides in on hover or focus; the link itself already names the project. */}
          <span
            aria-hidden
            className="card-tag absolute right-3 bottom-3 inline-flex items-center gap-1.5 bg-canvas/85 px-2.5 py-1 hud-label text-xs text-accent backdrop-blur-sm"
          >
            View Project
            <Icon icon={ArrowRight} />
          </span>
        </span>
      )}
      <span className="flex flex-1 flex-col p-6 pr-8 lg:justify-center lg:p-8">
        <span className="font-display text-2xl font-bold transition-colors group-hover:text-accent group-focus-visible:text-accent sm:text-3xl">{project.name}</span>
        <span className="mt-2 text-ink-muted lg:mt-3">{project.summary}</span>
        {/* Logos of the technologies it uses (names are in the project page). */}
        <span aria-hidden className="mt-5 flex flex-wrap gap-2">
          {previewLogos(project.stack).map((tool) => (
            <TechIcon key={tool} name={tool} />
          ))}
        </span>
      </span>
    </Link>
  );
}

/**
 * Home, top to bottom (the same order as `homeIndex` in site.ts, which the
 * depth gauge reads), after the loading screen (rendered by the root layout):
 * the name on its own (the page's h1), the landing (headline, actions, Open to
 * Work, the hologram projector), projects (an auto-rotating carousel) and the
 * system status (uptime and visitors); the
 * "Let's Build" invitation opens the footer, on every page. The career
 * timeline and GitHub activity live on the About page.
 */
export default function HomePage() {
  return (
    <>
      {/* First screen: the name on its own (the page's h1), running up behind the transparent header. */}
      <NameHero />

      {/* Second screen: headline, actions, Open to Work, and the hologram projector. */}
      <Landing />

      <Section id="projects" title={projectsSection.label} href={projectsSection.href} cta={projectsSection.cta}>
        <ProjectCarousel slides={projects.map((project) => <ProjectCard key={project.id} project={project} />)} names={projects.map((project) => project.name)} />
      </Section>

      {/* Live site status: uptime (UptimeRobot) and visitors (counted by /api/visit). */}
      <Section id="status" title="System Status">
        <SystemStatus />
      </Section>

    </>
  );
}
