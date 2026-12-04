import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Landing } from "@/components/hero/Landing";
import { NameHero } from "@/components/hero/NameHero";
import { Icon } from "@/components/icons";
import { ProjectCarousel } from "@/components/ProjectCarousel";
import { ScanImage } from "@/components/ScanImage";
import { SystemStatus } from "@/components/status/SystemStatus";
import { ArrowLink, Section } from "@/components/Section";
import { projects, type Project } from "@/content/projects";
import { getSection } from "@/content/site";

const projectsSection = getSection("projects");

/**
 * One project as a carousel slide: just its screenshot (scan-wipes in when
 * first seen, zooms on hover, with a View Project tag). The whole card links to
 * the project on the Projects page, where its name, summary and stack are (and
 * GADvance's demo loop).
 */
function ProjectCard({ project }: { project: Project }) {
  const thumbnail = project.images?.[0];
  return (
    <Link
      href={`/projects#${project.id}`}
      draggable={false}
      aria-label={`View project: ${project.name}`}
      className="project-card group hud-notch hud-notch-edge relative block aspect-video border border-line-strong bg-surface/80 transition-colors hover:border-accent hover:[--edge:var(--color-accent)] focus-visible:-outline-offset-4"
    >
      {thumbnail && <ScanImage src={thumbnail.src} alt={thumbnail.alt} sizes="(min-width: 64rem) 78vw, 85vw" amount={0.02} />}
      {/* Slides in on hover or focus; the link itself already names the project. */}
      <span
        aria-hidden
        className="card-tag absolute right-3 bottom-3 inline-flex items-center gap-1.5 bg-canvas/85 px-2.5 py-1 hud-label text-xs text-accent backdrop-blur-sm"
      >
        View Project
        <Icon icon={ArrowRight} />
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

      {/* The "See All Projects" arrow sits beside the carousel's Pause button, not under it. */}
      <Section id="projects" title={projectsSection.label}>
        <ProjectCarousel
          slides={projects.map((project) => <ProjectCard key={project.id} project={project} />)}
          names={projects.map((project) => project.name)}
          action={<ArrowLink href={projectsSection.href} label={projectsSection.cta} />}
        />
      </Section>

      {/* Live site status: uptime (UptimeRobot) and visitors (counted by /api/visit). */}
      <Section id="status" title="System Status">
        <SystemStatus />
      </Section>

    </>
  );
}
