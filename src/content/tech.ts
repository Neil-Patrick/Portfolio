/**
 * Logos for skills and project tools, from the devicon package (MIT).
 * Keyed by the exact display name used in skills.ts and projects.ts.
 *
 * To add a skill's logo: find it at https://devicon.dev, import its
 * "-original.svg" here, and add one line to `techIcons`. Use `mono: true` for
 * logos that are black by brand, so they follow the text color in dark mode.
 * Names with no entry get a neutral fallback glyph.
 */

import type { StaticImageData } from "next/image";

import bootstrap from "devicon/icons/bootstrap/bootstrap-original.svg";
import canva from "devicon/icons/canva/canva-original.svg";
import csharp from "devicon/icons/csharp/csharp-original.svg";
import css from "devicon/icons/css3/css3-original.svg";
import docker from "devicon/icons/docker/docker-original.svg";
import expo from "devicon/icons/expo/expo-original.svg";
import express from "devicon/icons/express/express-original.svg";
import figma from "devicon/icons/figma/figma-original.svg";
import git from "devicon/icons/git/git-original.svg";
import github from "devicon/icons/github/github-original.svg";
import html from "devicon/icons/html5/html5-original.svg";
import java from "devicon/icons/java/java-original.svg";
import javascript from "devicon/icons/javascript/javascript-original.svg";
import jest from "devicon/icons/jest/jest-plain.svg";
import laravel from "devicon/icons/laravel/laravel-original.svg";
import linkedin from "devicon/icons/linkedin/linkedin-original.svg";
import linkedinPlain from "devicon/icons/linkedin/linkedin-plain.svg"; // "in" cut out of the square, for the mono mask
import mysql from "devicon/icons/mysql/mysql-original.svg";
import numpy from "devicon/icons/numpy/numpy-original.svg";
import pandas from "devicon/icons/pandas/pandas-original.svg";
import scikitlearn from "devicon/icons/scikitlearn/scikitlearn-original.svg";
import nextjs from "devicon/icons/nextjs/nextjs-plain.svg"; // plain = N cut out of the disc, for the mono mask
import nodejs from "devicon/icons/nodejs/nodejs-original.svg";
import postgresql from "devicon/icons/postgresql/postgresql-original.svg";
import vitest from "devicon/icons/vitest/vitest-original.svg";
import python from "devicon/icons/python/python-original.svg";
import playwright from "devicon/icons/playwright/playwright-original.svg";
import react from "devicon/icons/react/react-original.svg";
import redis from "devicon/icons/redis/redis-original.svg";
import reactnative from "devicon/icons/reactnative/reactnative-original.svg";
import reactrouter from "devicon/icons/reactrouter/reactrouter-original.svg";
import sass from "devicon/icons/sass/sass-original.svg";
import supabase from "devicon/icons/supabase/supabase-original.svg";
import tailwindcss from "devicon/icons/tailwindcss/tailwindcss-original.svg";
import typescript from "devicon/icons/typescript/typescript-original.svg";
import vite from "devicon/icons/vitejs/vitejs-original.svg";
import vercel from "devicon/icons/vercel/vercel-original.svg";
import visualstudio from "devicon/icons/visualstudio/visualstudio-original.svg";
import vscode from "devicon/icons/vscode/vscode-original.svg";

/**
 * A static .svg import: a URL string under Turbopack, an image object under webpack.
 * `mono`: black-by-brand logo, drawn in the text color.
 * `darkBacking`: dark brand color that needs a light tile in dark mode to stay visible.
 * `monoSrc`: a cut-out variant for drawing a color logo in one ink (TechIcon's `mono` prop).
 */
export type TechIconData = {
  src: StaticImageData | string;
  mono?: boolean;
  darkBacking?: boolean;
  monoSrc?: StaticImageData | string;
};

export const techIcons: Record<string, TechIconData> = {
  // Languages
  Python: { src: python },
  JavaScript: { src: javascript },
  TypeScript: { src: typescript },
  Java: { src: java },
  "C#": { src: csharp },
  HTML: { src: html },
  CSS: { src: css },
  // Frameworks and libraries
  "Next.js": { src: nextjs, mono: true },
  React: { src: react },
  "React Native": { src: reactnative },
  Expo: { src: expo, mono: true },
  Vite: { src: vite },
  "React Router": { src: reactrouter },
  "Tailwind CSS": { src: tailwindcss },
  Bootstrap: { src: bootstrap },
  "Sass (SCSS)": { src: sass },
  // Phaser has no devicon logo: neutral glyph
  // Data and machine learning (NLTK has no devicon logo: neutral glyph)
  pandas: { src: pandas, darkBacking: true },
  NumPy: { src: numpy },
  "scikit-learn": { src: scikitlearn },
  // Backend and databases
  MySQL: { src: mysql, darkBacking: true },
  PostgreSQL: { src: postgresql },
  Supabase: { src: supabase },
  "Node.js": { src: nodejs },
  Express: { src: express, mono: true },
  Laravel: { src: laravel },
  "Redis (Upstash)": { src: redis },
  // Hosting, tools, design
  Vercel: { src: vercel, mono: true },
  Git: { src: git },
  Docker: { src: docker },
  Jest: { src: jest },
  Vitest: { src: vitest },
  Playwright: { src: playwright },
  GitHub: { src: github, mono: true },
  // Contact links (not technologies; listed so the same logo component draws them)
  LinkedIn: { src: linkedin, monoSrc: linkedinPlain },
  "Visual Studio": { src: visualstudio },
  "VS Code": { src: vscode },
  Figma: { src: figma },
  Canva: { src: canva },
  // Names with no devicon logo get a neutral glyph instead. See TechIcon.tsx.
};

/** Names without a devicon logo that are databases get a database glyph; others a neutral one. */
export const databaseGlyph = new Set(["SQL", "Turso (libSQL)"]);
