// @vitest-environment node
import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getHotSauces, getSportsGallery } from "./interests";
import { getProject, getProjects, heroChartProps } from "./projects";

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

  it("getProject returns null for unknown slug", async () => {
    expect(await getProject("nope")).toBeNull();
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

  it("real content loads sorted", () => {
    const r = getHotSauces().map((s) => s.rating);
    expect(r).toEqual([...r].sort((a, b) => b - a));
    expect(getHotSauces()).toHaveLength(6);
    expect(getSportsGallery()).toHaveLength(4);
  });
});
