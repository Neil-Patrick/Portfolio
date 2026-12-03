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
import { projects, type Project } from "@/content/projects";
import { getSection } from "@/content/site";

const projectsSection = getSection("projects");

/**
 * One project as a tile in the gliding strip: just its screenshot (scan-wipes
 * in when first seen, zooms on hover, with a "View Project" tag), linking to
 * the project on the Projects page. The link is named after the project.
 */
function ProjectTile({ project }: { project: Project }) {
  const thumbnail = project.images?.[0];
  return (
    <Link
      href={`/projects#${project.id}`}
      aria-label={project.name}
      draggable={false}
      className="project-card group hud-notch hud-notch-edge block border border-line-strong bg-surface/80 transition-colors hover:border-accent hover:[--edge:var(--color-accent)] focus-visible:-outline-offset-4"
    >
      <span className="relative block aspect-video">
        {thumbnail ? (
          <ScanImage src={thumbnail.src} alt={thumbnail.alt} sizes="(min-width: 64rem) 32vw, (min-width: 40rem) 46vw, 80vw" amount={0.02} />
        ) : (
          <span className="grid size-full place-items-center p-6 font-display text-2xl font-bold">{project.name}</span>
        )}
        {/* A short demo loop plays over the screenshot while the tile is hovered or focused. */}
        {project.video && <HoverVideo {...project.video.preview} />}
        <span
          aria-hidden
          className="card-tag absolute right-3 bottom-3 inline-flex items-center gap-1.5 bg-canvas/85 px-2.5 py-1 hud-label text-xs text-accent backdrop-blur-sm"
        >
          View Project
          <Icon icon={ArrowRight} />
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
        <ProjectCarousel tiles={projects.map((project) => <ProjectTile key={project.id} project={project} />)} />
      </Section>

      {/* Live site status: uptime (UptimeRobot) and visitors (counted by /api/visit). */}
      <Section id="status" title="System Status">
        <SystemStatus />
      </Section>

    </>
  );
}
