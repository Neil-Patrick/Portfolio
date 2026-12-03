/**
 * Site-wide content. Sources: CV, Credly, previous portfolio, and project repos.
 * Anything in [square brackets] is a PLACEHOLDER. Do not ship placeholders.
 */

export const site = {
  name: "Neil Patrick Pajadan",
  role: "Computer Science student specializing in Intelligent Systems",
  /** The live site's address: makes link previews (the share image) absolute URLs. */
  url: "https://pajadan.is-a.dev",
  /**
   * When the site started: the first commit (17 Nov 2026, 7:01 PM Philippine time). Home's
   * status section counts how long the site has been running from here.
   */
  launched: "2026-11-17T19:01:21+08:00",
  /**
   * The year Neil's first portfolio went online (an earlier site, not always up since), shown under
   * the running time as "Portfolio online since 2023". A year only, since the counter covers this site.
   */
  portfolioSince: 2023,
  /** Where Neil is based: the footer and About's "Based In". (The university stays in San Pablo City.) */
  location: "Calauan, Laguna",
  intro:
    "I'm a Computer Science student at Laguna State Polytechnic University, graduating in 2027. I build web apps with TypeScript and Next.js, and I'm moving toward data and AI work.",
  /** GitHub login for the home page activity section (stats come from the GitHub API). */
  githubUsername: "Neil-Patrick",
  /** Featured technologies in the home page preview. Up to 5. */
  featuredSkills: ["Python", "SQL", "PostgreSQL", "TypeScript", "Next.js"],
  /** Footer and Contact page. Phone number deliberately left off the public site. */
  contactLinks: [
    {
      label: "Email",
      href: "mailto:neilpatrick.dev@gmail.com",
      text: "neilpatrick.dev@gmail.com",
    },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/neil-patrick-pajadan/",
      text: "neil-patrick-pajadan",
    },
    {
      label: "GitHub",
      href: "https://github.com/Neil-Patrick",
      text: "Neil-Patrick",
    },
  ],
  /** About page body, one string per paragraph. */
  about: [
    "I'm a Computer Science student at Laguna State Polytechnic University in San Pablo City, specializing in Intelligent Systems. I expect to graduate in 2027.",
    "Most of what I've built so far is for the web: an anonymous message board and GADvance, a learning platform for our university's Gender and Development office. I build these with my thesis teammates, and we share the work across the whole stack, from the database to the interface.",
    "Now I'm moving toward data and AI: analysis, automation, and building with AI models. In 2026 I earned the IT Specialist – Artificial Intelligence certification, and my next projects are in that direction.",
    "Before university, I took the STEM track at Laguna Science National High School.",
  ],
  /**
   * The downloadable CV on the About page (public/cv.pdf, Neil's December 2026 CV,
   * without the phone number on purpose). To update it, replace public/cv.pdf. Setting
   * `href` to null brings back the "Download CV, Coming Soon" placeholder. `fileName`
   * is the name the download is saved under.
   */
  cv: {
    href: "/cv.pdf" as string | null,
    fileName: "Neil-Patrick-Pajadan-CV.pdf",
  },
  /** Shown on the landing's Open to Work chip and in the loading screen's system check. Neil: open to internships, jobs, and freelance work. */
  availability: "Open to Work",
  /** The chip's detail line (slides out on hover or focus; always in its link text). */
  availabilityDetail: "Internships, jobs & freelance",
  /**
   * Real profile photo, a path under public/ (for example "/me.jpg"). Shown only on
   * the About page (after the illustration resolves into it). While null, the
   * About page shows a clearly marked placeholder.
   */
  photo: "/me.jpg" as string | null,
  /**
   * Illustrated portrait. `holo`: black keyed out, projected on the home landing
   * (the real face stays off the home page). `illustrated`: the same portrait in
   * the About photo's square frame, shown first before the real photo.
   */
  avatar: {
    holo: "/avatar/holo.webp",
    holoSize: { width: 800, height: 1061 },
    illustrated: "/avatar/illustrated.jpg",
    alt: "Illustrated portrait of Neil Patrick Pajadan",
  },
  /** Home landing. Draft copy, true to the intro: edit freely. */
  landing: {
    /** One line each; they decode in. Keep each line short enough to fit a phone. */
    headline: ["CODE IN", "PROGRESS."],
    primaryCta: "Work With Me",
    secondaryCta: "See the Work",
  },
  /** "Let's Build", the call to action at the top of the footer on every page (FooterCta.tsx). */
  collaborate: {
    heading: "Let's Build Something",
    lead: "I'm open to internships, jobs, and freelance projects.",
  },
};

/**
 * Home page sections, top to bottom. Drives the depth gauge; a test checks
 * the page renders exactly these, in this order.
 */
export const homeIndex = [
  { id: "home", label: "Home" },
  { id: "intro", label: "Intro" },
  { id: "projects", label: "Projects" },
  { id: "status", label: "Status" },
  { id: "contact", label: "Contact" },
];

export type SectionId =
  | "home"
  | "about"
  | "credentials"
  | "technologies"
  | "projects"
  | "contact";

export type SiteSection = {
  id: SectionId;
  /** Used for the nav item, the home section heading, and the detail page h1. */
  label: string;
  /** Link text from the home preview to this section's page. */
  cta: string;
  /** Route of the section's own page. Home is "/". */
  href: string;
  /** Lead sentence under the section page's h1. */
  detail: string;
  /** Short subtitle shown with the section in the compass menu. */
  tab: string;
};

/** Order here is the order in the compass menu and the footer. The home page order is `homeIndex`. */
export const sections: SiteSection[] = [
  {
    id: "home",
    label: "Home",
    cta: "",
    href: "/",
    detail: "",
    tab: "Introduction",
  },
  {
    id: "about",
    label: "About",
    cta: "Read More About Me",
    href: "/about",
    tab: "Overview",
    detail: "Who I am, what I've built, and where I'm heading.",
  },
  {
    id: "credentials",
    label: "Credentials",
    cta: "See All Credentials",
    href: "/credentials",
    tab: "Certifications",
    detail:
      "My certifications in the order I earned them. Pick one to see its details and verify it on Credly, or filter by field.",
  },
  {
    id: "technologies",
    label: "Technologies",
    cta: "See All Technologies",
    href: "/technologies",
    tab: "Tools and Skills",
    detail:
      "The languages, frameworks, and tools I work with, grouped by area.",
  },
  {
    id: "projects",
    label: "Projects",
    cta: "See All Projects",
    href: "/projects",
    tab: "Team and Solo Builds",
    detail:
      "Two projects with my thesis team and one with a class team, where we split the work across the whole stack, and one I built on my own.",
  },
  {
    id: "contact",
    label: "Contact",
    cta: "See Contact Details",
    href: "/contact",
    tab: "Get in Touch",
    detail: "The best ways to reach me.",
  },
];

/** Look up a section by id (used by the detail pages). */
export function getSection(id: SectionId): SiteSection {
  const section = sections.find((s) => s.id === id);
  if (!section) throw new Error(`Unknown section: ${id}`);
  return section;
}
