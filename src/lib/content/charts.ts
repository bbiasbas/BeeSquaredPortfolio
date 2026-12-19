import { readFile } from "node:fs/promises";
import path from "node:path";

const KINDS = ["bar", "line", "scatter"] as const;

/** A `<Chart>` tag resolved to its data: serialisable, so it can cross to client components. */
export type ChartSpec = {
  kind: "bar" | "line" | "scatter";
  x: string;
  y: string | string[];
  title: string;
  xLabel?: string;
  yLabel?: string;
  label?: string;
  rows: Record<string, unknown>[];
};

/** Reads the `<Chart>` tag's data file (a bare file name in `dataDir`) into a ChartSpec. MDX props are strings only (ruling R3). */
export async function loadChart(
  props: Record<string, string>,
  dataDir = path.join(process.cwd(), "content/projects/data"),
): Promise<ChartSpec> {
  const { data, kind, x, y, title, xLabel, yLabel, label } = props;
  if (/[\\/]|\.\./.test(data)) throw new Error(`Chart data must be a file name in content/projects/data, got "${data}"`);
  if (!(KINDS as readonly string[]).includes(kind)) throw new Error(`Unknown chart kind "${kind}" for ${data}`);
  const rows = JSON.parse(await readFile(path.join(/*turbopackIgnore: true*/ dataDir, data), "utf8")) as Record<string, unknown>[];
  const ys = y.includes(",") ? y.split(",").map((s) => s.trim()) : y;
  const spec: ChartSpec = { kind: kind as ChartSpec["kind"], x, y: ys, title, rows };
  // Only keys that are set, so the spec stays plain for the client boundary.
  if (xLabel !== undefined) spec.xLabel = xLabel;
  if (yLabel !== undefined) spec.yLabel = yLabel;
  if (label !== undefined) spec.label = label;
  return spec;
}
