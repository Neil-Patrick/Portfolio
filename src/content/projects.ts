/**
 * Projects, newest first. Craftside and Datassentials are Neil's own (the only contributor);
 * GADvance and Untold Diaries are with the thesis team, Statera with a class
 * team, where work is shared across the whole stack. Descriptions and stacks come from each project's code, README,
 * and live site. Stacks list only what each project is built with (languages, frameworks,
 * databases and services); everyday tools (Figma, Vercel, test runners, editors) are left out.
 */

export type Project = {
  id: string;
  name: string;
  /** One line for the home page and project lists. */
  summary: string;
  /** What it does and for whom. */
  description: string;
  /** Month work started (YYYY-MM). From the repo's creation date; confirm with Neil. */
  started: string;
  stack: string[];
  links: { label: string; href: string }[];
  /**
   * Screenshots, shown on the Projects page (the first one large). Put the files
   * in public/projects/<id>/ and list them here, e.g.
   *   images: [{ src: "/projects/gadvance/1.webp", alt: "GADvance learning module with a quiz" }],
   * Until then, a labeled placeholder shows.
   */
  images?: { src: string; alt: string }[];
  /**
   * A demo video (files in public/projects/<id>/, encoded from the original
   * with ffmpeg; the original stays out of git). `preview` is a short muted
   * loop played over the screenshot on hover; `demo` is the full video for the
   * "Watch Demo" player, with `poster` shown before it plays.
   */
  video?: { preview: { webm: string; mp4: string }; demo: string; poster: string };
};

export const projects: Project[] = [
  {
    id: "craftside",
    name: "Craftside",
    summary: "A Minecraft-inspired 2D side-scroller with a built-in enchanting and anvil guide.",
    description:
      "A fan-made guide to Minecraft features that you explore like a game: pick a character, walk across pixel-art plains to a portal, and plan your enchantments with its enchanting and anvil guide. Not an official Minecraft product. Built on my own.",
    started: "2026-12",
    stack: ["Phaser", "TypeScript", "Vite"],
    links: [
      { label: "Live Site", href: "https://craftside-guide.vercel.app" },
      { label: "Source", href: "https://github.com/Neil-Patrick/Craftside" },
    ],
    images: [
      {
        src: "/projects/craftside/1.webp",
        alt: "Craftside: the headline 'Walk the plains. Plan your enchants.' beside a laptop showing a character on a stone path across pixel-art plains toward a purple portal, and a phone showing the main menu with Play, How to Play, Settings and About",
      },
    ],
  },
  {
    id: "datassentials",
    name: "Datassentials",
    summary: "A dataset checker that tells you if a CSV, TSV or JSON file fits your project, all in your browser.",
    description:
      "A browser tool that tells you whether a dataset fits what you're building. Load a file, say what you need from it, and get a clear verdict with a reason for every check. Your data never leaves your device. Built on my own.",
    started: "2026-11",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    links: [
      { label: "Live Site", href: "https://datassentials.vercel.app" },
      { label: "Source", href: "https://github.com/Neil-Patrick/Datassentials" },
    ],
    images: [
      {
        src: "/projects/datassentials/1.webp",
        alt: "Datassentials: \"Know if your data fits before you build on it.\" beside a fit report reading Does Not Fit, with checks for minimum rows, required columns and duplicate rows, and the app's home screen on a phone",
      },
    ],
  },
  {
    id: "gadvance",
    name: "GADvance",
    summary: "A Gender and Development learning platform for our university.",
    description:
      "A learning platform for our university's Gender and Development office. Students learn gender-equality topics through lessons and quizzes, and the office can see how they're progressing. Built with my thesis team.",
    started: "2026-02",
    stack: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Node.js",
      "Express",
      "Laravel",
      "MySQL",
      "Redis (Upstash)",
    ],
    links: [
      { label: "Live Site", href: "https://gadvance.vercel.app" },
      { label: "Source", href: "https://github.com/nathsuki73/gadvance" },
    ],
    images: [
      {
        src: "/projects/gadvance/1.webp",
        alt: "GADvance home page on a laptop: \"Empower. Educate. Advance Gender Equality.\" with a Get Started button above an illustration of a diverse group of people",
      },
    ],
    video: {
      preview: { webm: "/projects/gadvance/preview.webm", mp4: "/projects/gadvance/preview.mp4" },
      demo: "/projects/gadvance/demo.mp4",
      poster: "/projects/gadvance/demo-poster.webp",
    },
  },
  {
    id: "statera",
    name: "Statera",
    summary: "An Android app that links students' phone habits to their grades.",
    description:
      "An Android app that shows students how their phone habits relate to their grades. It tracks how they use their phone, then sorts them into one of six study profiles, from Academic at Risk to High-Functioning Academic. Built with a class team of eight.",
    started: "2026-01",
    stack: ["React Native", "Expo", "TypeScript", "React", "Next.js", "Tailwind CSS"],
    links: [
      { label: "App Source", href: "https://github.com/Neil-Patrick/Statera_App" },
      { label: "Website Source", href: "https://github.com/Neil-Patrick/Statera_FrontEnd" },
    ],
    images: [
      {
        src: "/projects/statera/1.webp",
        alt: "Statera: two phone screens showing behavioral profile results, Minimal Digital Engager and High-Functioning Academic, each with a 72% pattern match",
      },
    ],
  },
  {
    id: "untold-diaries",
    name: "Untold Diaries",
    summary: "An anonymous board for messages left unsaid, with an AI cat that reacts as you write.",
    description:
      "An anonymous board for messages left unsaid. Write to someone, attach a song if you like, and a friendly AI cat reacts to your words as you write. Built with my thesis team.",
    started: "2025-05",
    stack: [
      "Next.js",
      "React",
      "TypeScript",
      "Sass (SCSS)",
      "Tailwind CSS",
      "Turso (libSQL)",
    ],
    links: [
      { label: "Live Site", href: "https://untold-diaries.vercel.app" },
      { label: "Source", href: "https://github.com/nathsuki73/untold-diaries" },
    ],
    images: [
      {
        src: "/projects/untold-diaries/1.webp",
        alt: "Untold Diaries home page on a laptop and a phone: \"No names. No judgements. Just untold truths.\" with Share your story and Browse stories buttons and recent letters",
      },
    ],
  },
];
