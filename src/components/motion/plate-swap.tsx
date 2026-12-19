import type { ReactNode } from "react";

const hidden = "{opacity:0;visibility:hidden}";
const shown = "{opacity:1;visibility:visible}";
const hovered = "[data-works]>li:hover";

/**
 * Home's signature interaction (DESIGN.md, Checklist of works): hovering or keyboard-focusing
 * row N of the `[data-works]` list crossfades plate-and-label layer N in over the others (200ms).
 * Pure CSS, so it works before hydration and without JS. Hidden layers use `visibility: hidden`,
 * which keeps them out of the accessibility tree and tab order. Touch screens (no hover) keep the
 * lead; prefers-reduced-motion swaps instantly.
 */
export function PlateSwap({ layers }: { layers: ReactNode[] }) {
  const rule = (state: string, extra = "") =>
    layers.map((_, i) => `main${extra}:has([data-works]>li:nth-child(${i + 1})${state}) [data-plates]>:nth-child(${i + 1})`).join(",");
  const css = [
    "[data-plates]>*{transition:opacity 200ms ease-out,visibility 200ms}",
    "@media (prefers-reduced-motion:reduce){[data-plates]>*{transition:none}}",
    `[data-plates]>:not(:first-child),main:has([data-works] a:focus-visible) [data-plates]>*${hidden}`,
    // Hover wins over a lingering keyboard focus, so only one layer ever shows.
    `${rule(" a:focus-visible", `:not(:has(${hovered}))`)}${shown}`,
    `@media (hover:hover){main:has(${hovered}) [data-plates]>*${hidden}${rule(":hover")}${shown}}`,
    // At rest the lead row is the selected one (its plate is showing), so it wears the accent until another row takes over.
    "[data-works]>li:first-child a{color:var(--color-accent)}",
    "main:has([data-works] a:focus-visible) [data-works]>li:first-child a:not(:focus-visible){color:inherit}",
    `@media (hover:hover){main:has(${hovered}) [data-works]>li:first-child:not(:hover) a{color:inherit}}`,
  ].join("\n");

  return (
    <>
      <style href="plate-swap" precedence="default">
        {css}
      </style>
      <div data-plates className="grid">
        {layers.map((layer, i) => (
          <div key={i} className="col-start-1 row-start-1">
            {layer}
          </div>
        ))}
      </div>
    </>
  );
}
