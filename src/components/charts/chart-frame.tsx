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
  // Text stays in ink, never the series colour (DESIGN.md Ink Text Rule).
  itemStyle: { color: "var(--color-fg)" },
  labelStyle: { color: "var(--color-fg)" },
  cursor: { stroke: chartTheme.grid, fill: "transparent" },
};

export const toKeys = (y: string | string[]) => (Array.isArray(y) ? y : [y]);

type FrameProps = { title: string; data: Record<string, unknown>[]; columns: string[]; children: ReactElement };

function DataTable({ data, columns, className }: Omit<FrameProps, "title" | "children"> & { className: string }) {
  return (
    <table className={`w-full font-mono text-xs tabular-nums ${className}`}>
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
  );
}

export function ChartFrame({ title, data, columns, children }: FrameProps) {
  return (
    <figure className="m-0">
      {/* The plate's box. The chart fills it; without JS the rows fill it instead. */}
      <div className="relative h-80 w-full">
        <div role="img" aria-label={title} className="absolute inset-0">
          {/* initialDimension keeps Recharts quiet where layout is unmeasured (jsdom, first paint) */}
          <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 320 }}>
            {children}
          </ResponsiveContainer>
        </div>
        {/* The tables sit outside role="img", whose children are presentational, so screen readers get the rows.
            With JS: the sr-only copy. Without JS: the visible noscript copy, and the sr-only one drops out. */}
        <DataTable data={data} columns={columns} className="sr-only noscript:hidden" />
        <noscript>
          <DataTable data={data} columns={columns} className="relative" />
        </noscript>
      </div>
      <figcaption className="mt-2 text-sm text-muted">{title}</figcaption>
    </figure>
  );
}
