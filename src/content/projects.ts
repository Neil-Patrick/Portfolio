/**
 * Projects, newest first. Craftside and Datassentials are Neil's own (the only contributor);
 * GADvance and Untold Diaries are with the thesis team, Statera with a class
 * team, where work is shared across the whole stack. Descriptions and stacks come from each project's code, README,
 * and live site (stacks list notable tools, not every small helper library).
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
      "A fan-made, Minecraft-inspired website you play: pick a character and walk across pixel-art plains, with parallax mountains and forest under a sky that follows the time of day in the Philippines, to a portal. Its Enchanting Guide (press Q anywhere) shows what an enchanting table offers for any item, bookshelf count and level, and works out the cheapest order to combine enchanted books on an anvil, following Minecraft Java Edition 26.3. It plays with keyboard or touch controls and remembers your settings. The characters and art are original; it is not an official Minecraft product. Built on my own.",
    started: "2026-12",
    stack: ["Phaser", "TypeScript", "Vite", "Playwright", "Vercel"],
    links: [
      { label: "Live Site", href: "https://craftside-brown.vercel.app" },
      { label: "Source", href: "https://github.com/Neil-Patrick/Craftside" },
    ],
    images: [
      {
        src: "/projects/craftside/1.webp",
        alt: "Craftside in a desktop browser: a pixel-art character on grassy plains between a purple portal under a \"Lapis and Lore\" sign and a red \"Coming Soon\" portal, and the same world on a phone with touch arrows and a Sprint button",
      },
    ],
  },
  {
    id: "datassentials",
    name: "Datassentials",
    summary: "A dataset checker that tells you if a CSV, TSV or JSON file fits your project, all in your browser.",
    description:
      "A browser tool that checks whether a dataset fits what you're building. Load a CSV, TSV or JSON file (up to 50 MB), say what you need from it (a minimum number of rows, required columns, expected types, how many missing values you'll allow, class balance, whether duplicates are allowed), and get a verdict, Fits, Fits with warnings or Does not fit, with a reason for every check. It also profiles every column, suggests charts with a builder for more, and exports the report as Markdown or JSON. Everything runs in a Web Worker on your device: no uploads, no server, nothing saved. Built on my own.",
    started: "2026-11",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Vitest", "Playwright", "Figma", "Vercel"],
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
      "A web platform for the Gender and Development (GAD) office at our university in San Pablo City, Laguna. It teaches gender-equality topics through learning modules with lessons, quizzes, and assessments that suggest topics to review, tracks each learner's progress, and gives the office participation analytics.",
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
      "Jest",
      "Vercel",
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
      "An Android app that tracks a student's screen time, app usage, phone pickups, and unlocks over a chosen number of days, then sends that data with their GWA to a machine-learning API. The API sorts them into one of six behavioral profiles, from Academic at Risk to High-Functioning Academic, and breaks down their top app categories. A companion Next.js website walks through the same GWA form and results on the web. Built with a class team of eight.",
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
      "An anonymous message board. Write a message to someone, optionally attach a song from Spotify, and anyone can browse the messages or search them by recipient name. While you write, a \"therapist cat\" powered by an AI model through OpenRouter reacts to your draft with a short, supportive reply. Its prompt keeps replies brief, matches the writer's language (English, Filipino, or Taglish), and points anyone who mentions self-harm toward a crisis hotline; only free models are allowed, with fallback lines when the quota runs out. A captcha keeps spam out.",
    started: "2025-05",
    stack: [
      "Next.js",
      "React",
      "TypeScript",
      "Sass (SCSS)",
      "Tailwind CSS",
      "Turso (libSQL)",
      "Vercel",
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
