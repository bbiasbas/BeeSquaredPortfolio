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

type FrameProps = { title: string; data: Record<string, unknown>[]; columns: string[]; children: ReactElement };

export function ChartFrame({ title, data, columns, children }: FrameProps) {
  return (
    <figure className="m-0">
      <div role="img" aria-label={title} className="h-80 w-full">
        {/* Without JS Recharts draws nothing, so the plate shows its rows instead. */}
        <noscript>
          <table className="w-full font-mono text-xs tabular-nums">
            <thead>
              <tr className="border-b border-border text-left text-muted">
                {columns.map((c) => (
                  <th key={c} className="py-2 pr-4 font-normal">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i} className="border-b border-border">
                  {columns.map((c) => (
                    <td key={c} className="py-2 pr-4">
                      {String(row[c] ?? "")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </noscript>
        {/* initialDimension keeps Recharts quiet where layout is unmeasured (jsdom, first paint) */}
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 320 }}>
          {children}
        </ResponsiveContainer>
      </div>
      <figcaption className="mt-2 text-sm text-muted">{title}</figcaption>
    </figure>
  );
}
