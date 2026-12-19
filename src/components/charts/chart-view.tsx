"use client";

import type { ChartSpec } from "@/lib/content/charts";
import { BarChart } from "./bar-chart";
import { toKeys } from "./chart-frame";
import { LineChart } from "./line-chart";
import { ScatterChart } from "./scatter-chart";

/** The full chart for a loaded `<Chart>` tag: figure, caption, axes, tooltip and data tables. */
export function ChartView({ chart }: { chart: ChartSpec }) {
  const { kind, rows, x, y, title, xLabel, yLabel, label } = chart;
  if (kind === "bar") return <BarChart data={rows} x={x} y={y} title={title} />;
  if (kind === "line") return <LineChart data={rows} x={x} y={y} title={title} />;
  // A scatter plots one y series.
  const ys = toKeys(y)[0];
  return <ScatterChart data={rows} x={x} y={ys} label={label} xLabel={xLabel ?? x} yLabel={yLabel ?? ys} title={title} />;
}
