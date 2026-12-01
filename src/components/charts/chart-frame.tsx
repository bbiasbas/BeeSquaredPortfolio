"use client";

import type { ReactElement } from "react";
import { ResponsiveContainer } from "recharts";
import { chartTheme } from "./theme";

export const tick = { fill: chartTheme.axis, fontSize: 12, fontFamily: "var(--font-fragment-mono)" };
export const tooltipStyle = {
  contentStyle: {
    background: "var(--color-bg)",
    border: "1px solid var(--color-border)",
    borderRadius: 0,
    color: "var(--color-fg)",
    fontFamily: "var(--font-fragment-mono)",
    fontSize: 12,
  },
  cursor: { stroke: chartTheme.grid, fill: "transparent" },
};

export const toKeys = (y: string | string[]) => (Array.isArray(y) ? y : [y]);

export function ChartFrame({ title, children }: { title: string; children: ReactElement }) {
  return (
    <figure className="m-0">
      <div role="img" aria-label={title} className="h-80 w-full">
        {/* initialDimension keeps Recharts quiet where layout is unmeasured (jsdom, first paint) */}
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 320 }}>
          {children}
        </ResponsiveContainer>
      </div>
      <figcaption className="mt-2 text-sm text-muted">{title}</figcaption>
    </figure>
  );
}
