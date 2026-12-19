import type { ComponentProps } from "react";
import { ChartView } from "@/components/charts";
import { loadChart } from "@/lib/content/charts";

// MDX passes strings only (ruling R3), so every prop is a string.
type ChartProps = {
  data: string;
  kind: string;
  x: string;
  y: string;
  title: string;
  xLabel?: string;
  yLabel?: string;
  label?: string;
};

export async function Chart(props: ChartProps) {
  return <ChartView chart={await loadChart(props)} />;
}

export const mdxComponents = {
  Chart,
  // The catalogue number comes from the `section` counter reset on the article.
  h2: (props: ComponentProps<"h2">) => (
    <h2
      className="font-sans text-xl font-medium leading-tight tracking-tight [counter-increment:section] before:mb-2 before:block before:text-sm before:tabular-nums before:tracking-[0.02em] before:text-muted before:[font-stretch:125%] before:content-[counter(section,decimal-leading-zero)]"
      {...props}
    />
  ),
  h3: (props: ComponentProps<"h3">) => <h3 className="font-sans text-lg font-medium" {...props} />,
  p: (props: ComponentProps<"p">) => <p className="max-w-[70ch] font-serif text-lg leading-[1.6]" {...props} />,
  ul: (props: ComponentProps<"ul">) => (
    <ul className="max-w-[70ch] list-disc space-y-2 pl-6 font-serif text-lg leading-[1.6]" {...props} />
  ),
  ol: (props: ComponentProps<"ol">) => (
    <ol className="max-w-[70ch] list-decimal space-y-2 pl-6 font-serif text-lg leading-[1.6]" {...props} />
  ),
  a: (props: ComponentProps<"a">) => (
    <a className="underline decoration-border underline-offset-4 hover:decoration-accent" {...props} />
  ),
  code: (props: ComponentProps<"code">) => <code className="font-mono text-[0.9em]" {...props} />,
  pre: (props: ComponentProps<"pre">) => (
    <pre className="overflow-x-auto border border-border p-4 font-mono text-sm leading-relaxed" {...props} />
  ),
};
