"use client";

import { CartesianGrid, Scatter, ScatterChart as RScatterChart, Tooltip, XAxis, YAxis } from "recharts";
import { ChartFrame, tick, tooltipStyle } from "./chart-frame";
import { chartTheme, seriesColor } from "./theme";

type Props = {
  data: Record<string, unknown>[];
  x: string;
  y: string;
  /** field naming each point in the tooltip */
  label?: string;
  xLabel: string;
  yLabel: string;
  title: string;
};

export function ScatterChart({ data, x, y, label, xLabel, yLabel, title }: Props) {
  return (
    <ChartFrame title={title}>
      <RScatterChart>
        <CartesianGrid stroke={chartTheme.grid} />
        <XAxis type="number" dataKey={x} name={xLabel} tick={tick} stroke={chartTheme.axis} label={{ value: xLabel, position: "insideBottom", offset: -4, fill: chartTheme.axis, fontSize: 12 }} />
        <YAxis type="number" dataKey={y} name={yLabel} tick={tick} stroke={chartTheme.axis} label={{ value: yLabel, angle: -90, position: "insideLeft", fill: chartTheme.axis, fontSize: 12 }} />
        <Tooltip
          {...tooltipStyle}
          cursor={{ strokeDasharray: "3 3", stroke: chartTheme.grid }}
          labelFormatter={(_l, p) => (label && p?.[0] ? String(p[0].payload?.[label] ?? "") : "")}
        />
        <Scatter data={data} fill={seriesColor(0)} isAnimationActive={false} />
      </RScatterChart>
    </ChartFrame>
  );
}
