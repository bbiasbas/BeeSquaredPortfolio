export const chartTheme = {
  series: [1, 2, 3, 4, 5, 6].map((n) => `var(--chart-${n})`),
  axis: "var(--chart-axis)",
  grid: "var(--chart-grid)",
} as const;

export const seriesColor = (i: number) => chartTheme.series[i % chartTheme.series.length];
