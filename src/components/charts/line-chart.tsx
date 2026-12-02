"use client";

import { CartesianGrid, Line, LineChart as RLineChart, Tooltip, XAxis, YAxis } from "recharts";
import type { CartesianProps } from "./bar-chart";
import { ChartFrame, tick, toKeys, tooltipStyle } from "./chart-frame";
import { chartTheme, seriesColor } from "./theme";

export function LineChart({ data, x, y, title }: CartesianProps) {
  return (
    <ChartFrame title={title} data={data} columns={[x, ...toKeys(y)]}>
      <RLineChart data={data} accessibilityLayer={false}>
        <CartesianGrid stroke={chartTheme.grid} vertical={false} />
        <XAxis dataKey={x} tick={tick} stroke={chartTheme.axis} />
        <YAxis tick={tick} stroke={chartTheme.axis} />
        <Tooltip {...tooltipStyle} />
        {toKeys(y).map((k, i) => (
          <Line key={k} dataKey={k} stroke={seriesColor(i)} strokeWidth={2} dot={false} isAnimationActive={false} />
        ))}
      </RLineChart>
    </ChartFrame>
  );
}
