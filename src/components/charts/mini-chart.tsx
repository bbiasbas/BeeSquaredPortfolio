"use client";

import { memo } from "react";
import { Bar, BarChart, Line, LineChart, ResponsiveContainer, Scatter, ScatterChart, XAxis, YAxis } from "recharts";
import type { ChartSpec } from "@/lib/content/charts";
import { toKeys } from "./chart-frame";

// Every series in the project's tint: .project-tint re-points --chart-1.
const TINT = "var(--chart-1)";

function Plot({ chart: { kind, rows, x, y } }: { chart: ChartSpec }) {
  const keys = toKeys(y);
  if (kind === "bar")
    return (
      <BarChart data={rows} accessibilityLayer={false}>
        {keys.map((k) => (
          <Bar key={k} dataKey={k} fill={TINT} radius={[2, 2, 0, 0]} isAnimationActive={false} />
        ))}
      </BarChart>
    );
  if (kind === "line")
    return (
      <LineChart data={rows} accessibilityLayer={false}>
        {keys.map((k) => (
          <Line key={k} dataKey={k} stroke={TINT} strokeWidth={2} dot={false} isAnimationActive={false} />
        ))}
      </LineChart>
    );
  // A scatter needs numeric axes to place its dots; hidden ones draw nothing.
  return (
    <ScatterChart accessibilityLayer={false}>
      <XAxis type="number" dataKey={x} hide />
      <YAxis type="number" dataKey={keys[0]} hide />
      <Scatter data={rows} fill={TINT} isAnimationActive={false} />
    </ScatterChart>
  );
}

/**
 * A decorative thumbnail of a chart: no axes, grid, tooltip or text. Fills its parent. Memoised on
 * the chart object, so a ring re-render (hover, focus, drag) doesn't redraw every card's chart.
 */
export const MiniChart = memo(function MiniChart({ chart }: { chart: ChartSpec }) {
  return (
    <div aria-hidden="true" className="h-full w-full">
      {/* initialDimension keeps Recharts quiet where layout is unmeasured (jsdom, first paint) */}
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height: 200 }}>
        <Plot chart={chart} />
      </ResponsiveContainer>
    </div>
  );
});
