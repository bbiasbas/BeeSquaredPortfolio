import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { ProjectFrontmatter, parseOrThrow, type Project } from "./schemas";

// Routes that read content are prerendered, so the build need not trace this folder.
export async function getProjects(dir = path.join(process.cwd(), "content/projects")): Promise<Project[]> {
  const files = (await readdir(/*turbopackIgnore: true*/ dir)).filter((f) => f.endsWith(".mdx"));
  const projects = await Promise.all(
    files.map(async (file) => {
      const source = await readFile(path.join(/*turbopackIgnore: true*/ dir, file), "utf8");
      let parsed;
      try {
        parsed = matter(source);
      } catch (e) {
        throw new Error(`${file}: ${(e as Error).message}`);
      }
      const project = { ...parseOrThrow(ProjectFrontmatter, parsed.data, file), body: parsed.content };
      // File names are unique, so this also rules out two projects sharing a slug.
      if (project.slug !== path.basename(file, ".mdx")) {
        throw new Error(`${file}: slug "${project.slug}" must match the file name`);
      }
      return project;
    }),
  );
  return projects
    .filter((p) => process.env.NODE_ENV !== "production" || p.status !== "draft")
    .sort((a, b) => b.date.localeCompare(a.date));
}

export async function getProject(slug: string, dir?: string): Promise<Project | null> {
  return (await getProjects(dir)).find((p) => p.slug === slug) ?? null;
}

/** The plate: props of the body's own `<Chart data="<heroChart>" …/>` tag (ruling R14), or null if none. */
export function heroChartProps({ heroChart, body }: Pick<Project, "heroChart" | "body">): Record<string, string> | null {
  for (const [, attrs] of body.matchAll(/<Chart\s([^>]*?)\/>/g)) {
    const props = Object.fromEntries([...attrs.matchAll(/(\w+)="([^"]*)"/g)].map(([, key, value]) => [key, value]));
    if (props.data === heroChart) return props;
  }
  return null;
}
