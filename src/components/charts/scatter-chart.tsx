"use client";

import { CartesianGrid, LabelList, type LabelProps, Scatter, ScatterChart as RScatterChart, Tooltip, XAxis, YAxis } from "recharts";
import { ChartFrame, tick, tooltipStyle } from "./chart-frame";
import { chartTheme, seriesColor } from "./theme";

type Props = {
  data: Record<string, unknown>[];
  x: string;
  y: string;
  /** field naming each point, printed beside the dot and in the tooltip */
  label?: string;
  xLabel: string;
  yLabel: string;
  title: string;
  /** fixed range for both axes (e.g. [0, 10] for two 1–10 scales); otherwise Recharts picks one */
  domain?: [number, number];
};

export function ScatterChart({ data, x, y, label, xLabel, yLabel, title, domain }: Props) {
  // Six ticks over a pinned range: 0, 2, … 10 for [0, 10].
  const scale = domain ? { domain, tickCount: 6, allowDataOverflow: true } : {};
  // Names sit right of the dot, or left of it in the right half so they stay inside the plot.
  // In ink, not the series colour (the Ink Text Rule). Phones skip them: too narrow; the tooltip still names each dot.
  const xs = data.map((d) => Number(d[x]));
  const mid = domain ? (domain[0] + domain[1]) / 2 : (Math.min(...xs) + Math.max(...xs)) / 2;
  const dotLabel = ({ viewBox, value, index }: LabelProps) => {
    const box = viewBox as { x: number; y: number; width: number; height: number } | undefined;
    if (!box) return null;
    const left = xs[index ?? 0] > mid;
    const cx = box.x + box.width / 2;
    return (
      <text
        x={left ? cx - 10 : cx + 10}
        y={box.y + box.height / 2}
        dy="0.35em"
        textAnchor={left ? "end" : "start"}
        fill="var(--color-fg)"
        fontSize={12}
        fontFamily="var(--font-fragment-mono)"
        className="max-md:hidden"
      >
        {value}
      </text>
    );
  };
  return (
    <ChartFrame title={title} data={data} columns={label ? [label, x, y] : [x, y]}>
      <RScatterChart margin={{ top: 16, right: 24, bottom: 5, left: 5 }} accessibilityLayer={false}>
        <CartesianGrid stroke={chartTheme.grid} />
        <XAxis type="number" dataKey={x} name={xLabel} {...scale} tick={tick} stroke={chartTheme.axis} label={{ value: xLabel, position: "insideBottom", offset: -4, fill: chartTheme.axis, fontSize: 12, fontFamily: tick.fontFamily }} />
        <YAxis type="number" dataKey={y} name={yLabel} {...scale} tick={tick} stroke={chartTheme.axis} label={{ value: yLabel, angle: -90, position: "insideLeft", fill: chartTheme.axis, fontSize: 12, fontFamily: tick.fontFamily }} />
        <Tooltip
          {...tooltipStyle}
          cursor={{ strokeDasharray: "3 3", stroke: chartTheme.grid }}
          labelFormatter={(_l, p) => (label && p?.[0] ? String(p[0].payload?.[label] ?? "") : "")}
        />
        <Scatter data={data} fill={seriesColor(0)} isAnimationActive={false}>
          {label && <LabelList dataKey={label} content={dotLabel} />}
        </Scatter>
      </RScatterChart>
    </ChartFrame>
  );
}
