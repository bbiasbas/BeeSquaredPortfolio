import type { ReactNode } from "react";

/**
 * The hero entrance: the plate develops from grey and soft into colour, once, on load.
 *
 * Adapted from React Bits FadeContent, effect "develop" (https://reactbits.dev,
 * MIT + Commons Clause, Copyright (c) 2026 David Haz). Ported from GSAP to the CSS
 * keyframe `develop` in globals.css: nothing starts hidden (the keyframe only greys and
 * softens), it needs no JS to finish, and `motion-safe:` skips it entirely under
 * prefers-reduced-motion.
 */
export function FadeContent({ children }: { children: ReactNode }) {
  // On the svg, not the wrapper: Recharts inserts its svg at hydration, and a CSS animation starts on insertion.
  return <div className="motion-safe:[&_svg]:animate-develop">{children}</div>;
}
