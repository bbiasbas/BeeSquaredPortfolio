import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { ProjectFrontmatter, parseOrThrow, type Project } from "./schemas";

// Routes that read content are prerendered, so the build need not trace this folder.
export async function getProjects(dir = path.join(process.cwd(), "content/projects")): Promise<Project[]> {
  const files = (await readdir(/*turbopackIgnore: true*/ dir)).filter((f) => f.endsWith(".mdx"));
  const projects = await Promise.all(
    files.map(async (file) => {
      const { data, content } = matter(await readFile(path.join(/*turbopackIgnore: true*/ dir, file), "utf8"));
      return { ...parseOrThrow(ProjectFrontmatter, data, file), body: content };
    }),
  );
  return projects
    .filter((p) => process.env.NODE_ENV !== "production" || p.status !== "draft")
    .sort((a, b) => b.date.localeCompare(a.date));
}

export async function getProject(slug: string, dir?: string): Promise<Project | null> {
  return (await getProjects(dir)).find((p) => p.slug === slug) ?? null;
}
