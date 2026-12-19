// @vitest-environment node
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadChart } from "./charts";
import { getRingProjects } from "./ring";
import type { Project } from "./schemas";

const dataDir = path.join(__dirname, "__fixtures__/ring-data");

const project = (over: Partial<Project>): Project => ({
  title: "T",
  slug: "t",
  summary: "Summary.",
  date: "2026-01-01",
  status: "complete",
  tags: [],
  tools: [],
  dataSources: [],
  repoUrl: "https://x.y",
  heroChart: "sales.json",
  color: { light: "#c2410c", dark: "#f08a4b" },
  body: '<Chart data="sales.json" kind="bar" x="month" y="a, b" title="Sales" />',
  ...over,
});

// Newest first, as getProjects returns them.
const projects = [
  project({ slug: "c", date: "2026-03-01", overview: "Overview C.", tags: ["placeholder"] }),
  project({
    slug: "b",
    date: "2026-02-01",
    heroChart: "points.json",
    body: '<Chart data="points.json" kind="scatter" x="x" y="y" label="name" title="Points" />',
  }),
  project({ slug: "a", date: "2026-01-01", heroChart: "missing.json" }),
];

describe("getRingProjects", () => {
  it("numbers follow the projects index, oldest = 01, and skip projects without a hero chart", async () => {
    const ring = await getRingProjects(projects, dataDir);
    expect(ring.map((p) => [p.slug, p.number])).toEqual([
      ["c", "03"],
      ["b", "02"],
    ]);
  });

  it("overview falls back to summary", async () => {
    const [c, b] = await getRingProjects(projects, dataDir);
    expect(c.overview).toBe("Overview C.");
    expect(b.overview).toBe("Summary.");
  });

  it("placeholder is true when tagged", async () => {
    const [c, b] = await getRingProjects(projects, dataDir);
    expect(c.placeholder).toBe(true);
    expect(b.placeholder).toBe(false);
  });

  it("carries title and colour", async () => {
    const [c] = await getRingProjects(projects, dataDir);
    expect(c.title).toBe("T");
    expect(c.color).toEqual({ light: "#c2410c", dark: "#f08a4b" });
  });

  it("chart rows are the JSON file's rows and a comma-separated y becomes series", async () => {
    const [c, b] = await getRingProjects(projects, dataDir);
    expect(c.chart.rows).toEqual(JSON.parse(readFileSync(path.join(dataDir, "sales.json"), "utf8")));
    expect(c.chart).toMatchObject({ kind: "bar", x: "month", y: ["a", "b"], title: "Sales" });
    expect(b.chart).toMatchObject({ kind: "scatter", x: "x", y: "y", label: "name", title: "Points" });
  });
});

describe("loadChart", () => {
  it("rejects a data path outside the data folder", async () => {
    await expect(loadChart({ data: "../x.json", kind: "bar", x: "a", y: "b", title: "t" }, dataDir)).rejects.toThrow(/file name/);
  });

  it("rejects an unknown kind", async () => {
    await expect(loadChart({ data: "sales.json", kind: "pie", x: "a", y: "b", title: "t" }, dataDir)).rejects.toThrow(/Unknown chart kind/);
  });
});
