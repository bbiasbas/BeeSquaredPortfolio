// @vitest-environment node
import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getHotSauces, getSportsGallery } from "./interests";
import { getProject, getProjects, heroChartProps } from "./projects";
import { ProjectFrontmatter } from "./schemas";

const fx = path.join(__dirname, "__fixtures__");

describe("projects", () => {
  it("getProjects returns both placeholders newest first", async () => {
    const projects = await getProjects();
    expect(projects.map((p) => p.slug)).toEqual(["placeholder-two", "placeholder-one"]);
    expect(projects[0].date > projects[1].date).toBe(true);
  });

  it("each project's heroChart data file exists", async () => {
    for (const p of await getProjects()) {
      expect(existsSync(path.join(process.cwd(), "content/projects/data", p.heroChart))).toBe(true);
    }
  });

  it("invalid frontmatter throws naming file and field", async () => {
    await expect(getProjects(path.join(fx, "projects"))).rejects.toThrow(/no-title\.mdx: title/);
  });

  it("slug must match the file name, which also rules out duplicates", async () => {
    await expect(getProjects(path.join(fx, "projects-slug"))).rejects.toThrow(/^wrong-name\.mdx: slug "placeholder-one"/);
  });

  it("color is required", async () => {
    await expect(getProjects(path.join(fx, "projects-color"))).rejects.toThrow(/no-color\.mdx: color/);
  });

  it("color must be hex per theme; overview is optional", () => {
    const base = { title: "T", slug: "t", summary: "S", date: "2026-01-01", status: "complete", tags: [], tools: [], dataSources: [], repoUrl: "https://x.y", heroChart: "a.json" };
    expect(ProjectFrontmatter.safeParse({ ...base, color: { light: "#c2410c", dark: "#f08a4b" } }).success).toBe(true);
    expect(ProjectFrontmatter.safeParse({ ...base, color: { light: "#c2410c", dark: "#f08a4b" }, overview: "Text." }).success).toBe(true);
    const bad = ProjectFrontmatter.safeParse({ ...base, color: { light: "blue", dark: "#f08a4b" } });
    expect(bad.success).toBe(false);
    expect(bad.error?.issues[0].path.join(".")).toBe("color.light");
  });

  it("YAML syntax error names the file", async () => {
    await expect(getProjects(path.join(fx, "projects-yaml"))).rejects.toThrow(/^bad-yaml\.mdx: /);
  });

  it("getProject returns null for unknown slug", async () => {
    expect(await getProject("nope")).toBeNull();
  });

  it("project links must be http(s)", () => {
    const base = { title: "T", slug: "t", summary: "S", date: "2026-01-01", status: "complete", tags: [], tools: [], dataSources: [], heroChart: "a.json", color: { light: "#c2410c", dark: "#f08a4b" } };
    expect(ProjectFrontmatter.safeParse({ ...base, repoUrl: "https://github.com/x/y" }).success).toBe(true);
    expect(ProjectFrontmatter.safeParse({ ...base, repoUrl: "javascript:alert(1)" }).success).toBe(false);
    expect(ProjectFrontmatter.safeParse({ ...base, repoUrl: "https://x.y", datasetUrl: "data:text/csv,a" }).success).toBe(false);
  });

  it("heroChartProps reads the body's Chart tag for heroChart", () => {
    const body = `<Chart data="a.json" kind="bar" x="m" y="n" title="A" />\n\n<Chart data="b.json" kind="scatter" x="h" y="s" label="name" title="B" />`;
    expect(heroChartProps({ heroChart: "b.json", body })).toEqual({ data: "b.json", kind: "scatter", x: "h", y: "s", label: "name", title: "B" });
    expect(heroChartProps({ heroChart: "c.json", body })).toBeNull();
  });
});

describe("interests", () => {
  it("hot sauce rejects heat 11", () => {
    expect(() => getHotSauces(path.join(fx, "interests"))).toThrow(/hot-sauce\.json: 0\.heat/);
  });

  it("gallery photo requires non-empty alt", () => {
    expect(() => getSportsGallery(path.join(fx, "interests"))).toThrow(/sports-gallery\.json: 0\.alt/);
  });

  it("JSON syntax error names the file", () => {
    expect(() => getHotSauces(path.join(fx, "interests-json"))).toThrow(/^hot-sauce\.json: /);
  });

  it("real content loads sorted", () => {
    const r = getHotSauces().map((s) => s.rating);
    expect(r).toEqual([...r].sort((a, b) => b - a));
    expect(getHotSauces()).toHaveLength(6);
    expect(getSportsGallery()).toHaveLength(4);
  });
});
