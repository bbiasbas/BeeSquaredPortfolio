import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ChartSpec } from "@/lib/content/charts";
import { BarChart, ChartView, LineChart, MiniChart, ScatterChart } from "./index";

const data = [
  { a: "one", b: 1, c: 2 },
  { a: "two", b: 3, c: 4 },
];

describe("charts", () => {
  it.each([
    ["bar", <BarChart key="b" data={data} x="a" y={["b", "c"]} title="Bar title" />, "Bar title"],
    ["line", <LineChart key="l" data={data} x="a" y="b" title="Line title" />, "Line title"],
    [
      "scatter",
      <ScatterChart key="s" data={data} x="b" y="c" label="a" xLabel="B" yLabel="C" title="Scatter title" />,
      "Scatter title",
    ],
  ])("each chart renders figcaption and aria-label: %s", (_n, el, title) => {
    const { container } = render(el);
    expect(container.querySelector("figure")).toBeInTheDocument();
    expect(container.querySelector("figcaption")).toHaveTextContent(title);
    expect(screen.getByRole("img", { name: title })).toBeInTheDocument();
  });

  it.each([
    ["bar", <BarChart key="b" data={data} x="a" y={["b", "c"]} title="Bar title" />],
    ["line", <LineChart key="l" data={data} x="a" y="b" title="Line title" />],
    ["scatter", <ScatterChart key="s" data={data} x="b" y="c" label="a" xLabel="B" yLabel="C" title="Scatter title" />],
  ])("with JS, screen readers get the data table and the svg is no tab stop: %s", (_n, el) => {
    const { container } = render(el);
    const tables = container.querySelectorAll("table");
    expect(tables).toHaveLength(1);
    expect(tables[0]).toHaveClass("sr-only");
    expect(container.querySelector('[role="img"] table')).toBeNull();
    const rows = [...tables[0].querySelectorAll("tbody tr")].map((tr) => [...tr.querySelectorAll("td")].map((td) => td.textContent));
    expect(rows).toHaveLength(data.length);
    expect(rows[0]).toContain("1");
    expect(container.querySelector("svg")).toBeInTheDocument();
    expect(container.querySelector("[tabindex]:not([tabindex='-1'])")).toBeNull();
  });

  it("no-JS fallback table sits outside the role=img plate", () => {
    // Server markup, parsed with scripting off (DOMParser), is what a no-JS visitor gets.
    const html = renderToStaticMarkup(<BarChart data={data} x="a" y={["b", "c"]} title="Bar title" />);
    const doc = new DOMParser().parseFromString(html, "text/html");
    const img = doc.querySelector('[role="img"]');
    expect(img?.getAttribute("aria-label")).toBe("Bar title");
    expect(doc.querySelectorAll("noscript table tbody tr")).toHaveLength(2);
    expect(img?.querySelector("table")).toBeNull();
    // The always-present sr-only copy hides itself when scripting is off, so it is not read twice.
    expect(doc.querySelector("table.sr-only")?.classList.contains("noscript:hidden")).toBe(true);
  });

  it.each<[string, ChartSpec]>([
    ["bar", { kind: "bar", x: "a", y: ["b", "c"], title: "Bar title", rows: data }],
    ["line", { kind: "line", x: "a", y: "b", title: "Line title", rows: data }],
    ["scatter", { kind: "scatter", x: "b", y: "c", label: "a", title: "Scatter title", rows: data }],
  ])("MiniChart is decorative: aria-hidden root, no axes: %s", (_n, chart) => {
    const { container } = render(<MiniChart chart={chart} />);
    const root = container.firstElementChild;
    expect(root).toHaveAttribute("aria-hidden", "true");
    expect(root?.querySelector("svg")).toBeInTheDocument();
    expect(container.querySelector(".recharts-cartesian-axis")).toBeNull();
    expect(container.querySelector("figcaption, table")).toBeNull();
  });

  it("ChartView renders the same chart as the matching component", () => {
    const spec: ChartSpec = { kind: "scatter", x: "b", y: "c", label: "a", title: "Scatter title", rows: data };
    const view = renderToStaticMarkup(<ChartView chart={spec} />);
    const direct = renderToStaticMarkup(<ScatterChart data={data} x="b" y="c" label="a" xLabel="b" yLabel="c" title="Scatter title" />);
    expect(view).toBe(direct);
  });

  it("no hex colours in chart source", () => {
    const hex = new RegExp("#" + "[0-9a-fA-F]{3,8}" + "\\b");
    for (const f of readdirSync(__dirname)) {
      expect(readFileSync(join(__dirname, f), "utf8"), f).not.toMatch(hex);
    }
  });
});
