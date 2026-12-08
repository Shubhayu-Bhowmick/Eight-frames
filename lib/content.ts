import "server-only";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

// Reads the course from content/. See content/README.md for the layout.

const CONTENT_DIR = path.join(process.cwd(), "content");
const NUMBERED = /^(\d{2})-([a-z0-9-]+)$/;
const NUMBERED_MDX = /^(\d{2})-([a-z0-9-]+)\.mdx$/;

export type ModuleStatus = "open" | "soon";

export type TopicMeta = {
  slug: string; // URL part, e.g. "parameters"
  file: string; // file name without extension, e.g. "02-parameters"
  number: number; // position within the module
  code: string; // "1.2"
  title: string;
  group: string;
  mentalModel: string;
  key: string; // "<module>/<topic>", used to save progress
  checkIds: string[]; // ids of the <Check> blocks in this topic
};

export type CourseModule = {
  slug: string; // URL part, e.g. "learning"
  folder: string; // e.g. "01-learning"
  number: number;
  title: string;
  question: string;
  status: ModuleStatus;
  groups: string[];
  bridge: string;
  frame: string; // the module's mental model in one sentence
  project: string; // what this module adds to the running project
  topics: TopicMeta[];
};

export type Course = {
  title: string;
  tagline: string;
  modules: CourseModule[];
};

function readJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(file, "utf8")) as T;
}

function loadTopics(folder: string, moduleSlug: string, moduleNumber: number): TopicMeta[] {
  const dir = path.join(CONTENT_DIR, folder);
  return fs
    .readdirSync(dir)
    .filter((f) => NUMBERED_MDX.test(f))
    .sort()
    .map((f) => {
      const [, num, slug] = f.match(NUMBERED_MDX)!;
      const { data, content } = matter(fs.readFileSync(path.join(dir, f), "utf8"));
      const checkIds = [
        ...[...content.matchAll(/<Check\b[\s\S]*?\bid="([^"]+)"/g)].map((m) => m[1]),
        // A code lab counts as a check: it passes when the learner's code works.
        ...[...content.matchAll(/<CodeLab\b[^>]*\blab="([^"]+)"/g)].map((m) => `lab:${m[1]}`),
      ];
      const number = Number(num);
      return {
        slug,
        file: f.replace(/\.mdx$/, ""),
        number,
        code: `${moduleNumber}.${number}`,
        title: String(data.title ?? slug),
        group: String(data.group ?? ""),
        mentalModel: String(data.mentalModel ?? ""),
        key: `${moduleSlug}/${slug}`,
        checkIds,
      };
    });
}

let cached: Course | null = null;

export function getCourse(): Course {
  if (cached) return cached;
  const course = readJson<{ title: string; tagline: string }>(path.join(CONTENT_DIR, "course.json"));
  const modules = fs
    .readdirSync(CONTENT_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && NUMBERED.test(d.name))
    .map((d) => d.name)
    .sort()
    .map((folder) => {
      const [, num, slug] = folder.match(NUMBERED)!;
      const number = Number(num);
      const meta = readJson<Omit<CourseModule, "slug" | "folder" | "number" | "topics">>(
        path.join(CONTENT_DIR, folder, "module.json"),
      );
      return { ...meta, slug, folder, number, topics: loadTopics(folder, slug, number) };
    });
  cached = { ...course, modules };
  return cached;
}

export function getModule(slug: string): CourseModule | undefined {
  return getCourse().modules.find((m) => m.slug === slug);
}

export function getTopic(moduleSlug: string, topicSlug: string) {
  const mod = getModule(moduleSlug);
  if (!mod || mod.status !== "open") return undefined;
  const index = mod.topics.findIndex((t) => t.slug === topicSlug);
  if (index === -1) return undefined;
  return {
    module: mod,
    topic: mod.topics[index],
    previous: mod.topics[index - 1],
    next: mod.topics[index + 1],
  };
}

export function topicHref(moduleSlug: string, topicSlug: string) {
  return `/learn/${moduleSlug}/${topicSlug}`;
}
