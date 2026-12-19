"use client";

import { Bar, BarChart as RBarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { ChartFrame, tick, toKeys, tooltipStyle } from "./chart-frame";
import { chartTheme, seriesColor } from "./theme";

export type CartesianProps = {
  data: Record<string, unknown>[];
  x: string;
  y: string | string[];
  title: string;
};

export function BarChart({ data, x, y, title }: CartesianProps) {
  return (
    <ChartFrame title={title} data={data} columns={[x, ...toKeys(y)]}>
      <RBarChart data={data} accessibilityLayer={false}>
        <CartesianGrid stroke={chartTheme.grid} vertical={false} />
        <XAxis dataKey={x} tick={tick} stroke={chartTheme.axis} />
        <YAxis tick={tick} stroke={chartTheme.axis} />
        <Tooltip {...tooltipStyle} />
        {toKeys(y).map((k, i) => (
          <Bar key={k} dataKey={k} fill={seriesColor(i)} radius={[2, 2, 0, 0]} isAnimationActive={false} />
        ))}
      </RBarChart>
    </ChartFrame>
  );
}
