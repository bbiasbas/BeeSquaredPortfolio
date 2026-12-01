import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BarChart, LineChart, ScatterChart } from "./index";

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

  it("no-JS fallback table sits outside the role=img plate", () => {
    // Server markup, parsed with scripting off (DOMParser), is what a no-JS visitor gets.
    const html = renderToStaticMarkup(<BarChart data={data} x="a" y={["b", "c"]} title="Bar title" />);
    const doc = new DOMParser().parseFromString(html, "text/html");
    const img = doc.querySelector('[role="img"]');
    expect(img?.getAttribute("aria-label")).toBe("Bar title");
    expect(doc.querySelectorAll("table tbody tr")).toHaveLength(2);
    expect(img?.querySelector("table")).toBeNull();
  });

  it("no hex colours in chart source", () => {
    const hex = new RegExp("#" + "[0-9a-fA-F]{3,8}" + "\\b");
    for (const f of readdirSync(__dirname)) {
      expect(readFileSync(join(__dirname, f), "utf8"), f).not.toMatch(hex);
    }
  });
});
