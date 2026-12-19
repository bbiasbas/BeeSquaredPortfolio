import { loadChart, type ChartSpec } from "./charts";
import { heroChartProps } from "./projects";
import type { Project } from "./schemas";

/** What the client-side project ring needs per project: plain data only. */
export type RingProject = {
  slug: string;
  number: string;
  title: string;
  overview: string;
  placeholder: boolean;
  color: { light: string; dark: string };
  chart: ChartSpec;
};

/**
 * `projects` come newest first, as getProjects returns them. Numbers are counted over the whole
 * list (oldest = "01") before projects without a hero `<Chart/>` are left out, so they match /projects.
 */
export async function getRingProjects(projects: Project[], dataDir?: string): Promise<RingProject[]> {
  const ring = await Promise.all(
    projects.map(async (p, i): Promise<RingProject | null> => {
      const props = heroChartProps(p);
      if (!props) return null;
      return {
        slug: p.slug,
        number: String(projects.length - i).padStart(2, "0"),
        title: p.title,
        overview: p.overview ?? p.summary,
        placeholder: p.tags.includes("placeholder"),
        color: p.color,
        chart: await loadChart(props, dataDir),
      };
    }),
  );
  return ring.filter((p): p is RingProject => p !== null);
}
