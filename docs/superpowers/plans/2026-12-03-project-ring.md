# Project Ring Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A 3D ring of project cards on `/projects`. Clicking a card morphs it into a Modal Cards-style preview of the project.

**Architecture:** The server page loads each project's hero chart rows into a serialisable `RingProject[]` and passes it to a client `ProjectRing`. `ProjectRing` takes its rotation, drag and hover-pause mechanics from the installed `rotating-cards` source. It opens a `ProjectRingModal` built from the installed `modal-cards` source, using a FLIP morph from the clicked card's on-screen rect. Per-project colour reaches the charts by overriding `--chart-1` inside a `.project-tint` wrapper, so the existing chart components need no colour props.

**Tech Stack:** Next 16 (App Router, server components), React 19, motion, Recharts, Tailwind 4, Zod 4, Vitest + Testing Library, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-03-project-ring-design.md`

## Global Constraints

- Read `node_modules/next/dist/docs/` before any Next-specific API (AGENTS.md).
- Colour utilities: only `bg-bg`, `text-fg`, `text-muted`, `text-accent`, `border-border` (and those five names in other utilities). Tailwind's palette is switched off.
- Chart colours only through CSS variables. Chart text is ink (`fg`/`muted`), never a series colour.
- Placeholder projects visibly carry "Placeholder study — synthetic data".
- Card sizes: 260×320, radius 460 (≥ `md`, 768px). 190×240, radius 280 below `md`.
- Minimum ring cards: 6. Ring: autoplay on, drag on, mouse wheel off, pause on hover.
- Modal button copy: "View the full project", linking to `/projects/<slug>`.
- Colour contrast: each project colour ≥ 3:1 against `#f4f5f6` (light) and `#121316` (dark).
- The installed files in `src/components/react-bits/` are never edited.
- Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. A drag that ends over a card must not open it. Only a press that moves less than 5px opens it (Task 4 test).
2. Keyboard focus on a card pauses the ring, so the focused card doesn't spin away mid-Tab (Task 4 test).
3. A project whose body has no matching `<Chart data="<heroChart>"/>` is left out of the ring instead of crashing the page (Task 3 test).
4. The page doesn't scroll behind the open modal, and scrolling comes back after it closes (Task 5 test).
5. Resizing the window or changing the theme while the modal is open: the close morph goes back to the card's *current* rect (measured again on close), and colours follow the theme through CSS variables (Task 5 test for re-measure; theme checked visually in Task 7).

---

### Task 1: Install React Bits components

**Prerequisite (owner):** `REACTBITS_LICENSE_KEY=...` in `.env.local`. It doesn't exist yet. Stop and ask if it's missing.

**Files:**
- Create: `components.json` (by hand; **do not run `shadcn init` or `react-bits-pro init`**, which can rewrite `globals.css`)
- Create (installed): `src/components/react-bits/rotating-cards.tsx`, `src/components/react-bits/modal-cards.tsx`
- Modify: `package.json`, `pnpm-lock.yaml` (adds `motion`)

- [ ] **Step 1:** Write `components.json`: `style: "new-york"`, `rsc: true`, `tsx: true`, `tailwind.css: "src/app/globals.css"`, `tailwind.cssVariables: false`, aliases `components: "@/components"`, `utils: "@/lib/utils"`, `ui: "@/components/ui"`, plus the two registries `@reactbits-starter` and `@reactbits-pro` (URLs `https://pro.reactbits.dev/api/r/{starter|pro}/{name}.json`, header `Authorization: Bearer ${REACTBITS_LICENSE_KEY}`).
- [ ] **Step 2:** Run `pnpm dlx shadcn@latest add @reactbits-starter/rotating-cards-tw @reactbits-starter/modal-cards-tw`. Expected: both files under `src/components/react-bits/`, and `motion` in dependencies. Run `git diff --stat`: only the files listed above changed. Revert anything else (especially `globals.css`).
- [ ] **Step 3:** Run `pnpm lint && pnpm test`. Expected: PASS. If lint fails inside the installed files, add `src/components/react-bits/**` to the ESLint ignores. Don't edit the files.
- [ ] **Step 4:** Read both installed files. Note for Tasks 4–5: how Rotating Cards drives rotation (motion value vs. CSS animation), where it pauses, and Modal Cards' spring presets, backdrop markup and Escape handling.
- [ ] **Step 5:** Commit `chore: install rotating-cards and modal-cards from React Bits Pro`.

### Task 2: Frontmatter `overview` and `color`, with contrast check

**Files:**
- Create: `src/lib/contrast.ts`, `src/lib/contrast.test.ts`
- Modify: `src/lib/content/schemas.ts`, `content/projects/placeholder-one.mdx`, `content/projects/placeholder-two.mdx`, fixture `.mdx` files under `src/lib/content/__fixtures__/projects*/`, `src/lib/content/content.test.ts`

**Interfaces:**
- Produces: `contrastRatio(a: string, b: string): number` (WCAG 2.x, `#rrggbb` inputs). `ProjectFrontmatter` gains `overview?: string` and `color: { light: string; dark: string }` (each `/^#[0-9a-f]{6}$/i`).

- [ ] **Step 1: Failing tests.** In `contrast.test.ts`:
  - `contrastRatio("#000000", "#ffffff")` ≈ 21 (`toBeCloseTo(21, 1)`).
  - `contrastRatio("#f4f5f6", "#f4f5f6")` = 1.
  - **Every project in `content/projects`** (through `getProjects()`): `contrastRatio(color.light, "#f4f5f6") >= 3` and `contrastRatio(color.dark, "#121316") >= 3`.

  In `content.test.ts`: frontmatter without `color` throws `<file>: color ...`. `color.light: "blue"` throws. `overview` is optional.
- [ ] **Step 2:** Run `pnpm test src/lib`. Expected: FAIL.
- [ ] **Step 3:** Implement `contrastRatio`, extend the schema, and add `color` to the fixtures that must parse.
- [ ] **Step 4:** Add to the placeholders. Start values, then adjust until the contrast test passes:
  - placeholder-one: `color: { light: "#c2410c", dark: "#f08a4b" }`, plus an `overview` of 2–3 sentences saying it's a placeholder study of monthly order volume.
  - placeholder-two: `color: { light: "#0f7b6c", dark: "#2bb39c" }`, plus an `overview` saying it's a placeholder study of practice hours vs score.

  Overviews must not invent findings.
- [ ] **Step 5:** Run `pnpm test`. Expected: PASS.
- [ ] **Step 6:** Commit `feat: project overview and per-theme colour in frontmatter`.

### Task 3: Ring data and charts

**Files:**
- Create: `src/lib/content/charts.ts`, `src/lib/content/ring.ts`, `src/lib/content/ring.test.ts`, `src/components/charts/chart-view.tsx`, `src/components/charts/mini-chart.tsx`
- Modify: `src/components/mdx-components.tsx` (`Chart` uses `loadChart`), `src/components/charts/index.ts`, `src/components/charts/charts.test.tsx`, `src/app/globals.css`

**Interfaces:**
- Produces:
  ```ts
  // src/lib/content/charts.ts
  export type ChartSpec = { kind: "bar" | "line" | "scatter"; x: string; y: string | string[]; title: string;
    xLabel?: string; yLabel?: string; label?: string; rows: Record<string, unknown>[] };
  export async function loadChart(props: Record<string, string>, dataDir?: string): Promise<ChartSpec>;
  // src/lib/content/ring.ts
  export type RingProject = { slug: string; number: string; title: string; overview: string;
    placeholder: boolean; color: { light: string; dark: string }; chart: ChartSpec };
  export async function getRingProjects(projects: Project[], dataDir?: string): Promise<RingProject[]>;
  // components
  export function ChartView({ chart }: { chart: ChartSpec }): JSX.Element;   // "use client", full chart
  export function MiniChart({ chart }: { chart: ChartSpec }): JSX.Element;   // "use client", aria-hidden
  ```
- CSS: `.project-tint` sets `--chart-1: var(--tint-light)` and `--tint: var(--tint-light)`, with the dark values in **both** dark selectors (`@media (prefers-color-scheme: dark) :root:not([data-theme="light"]) .project-tint` and `:root[data-theme="dark"] .project-tint`). Components set `--tint-light`/`--tint-dark` inline.

- [ ] **Step 1: Failing tests** in `ring.test.ts`, run against the fixtures dir:
  - `number` follows the projects index: oldest = "01", zero-padded. For input sorted newest first, `projects.length - i`.
  - `overview` falls back to `summary` when it's missing.
  - `placeholder` is true when `tags` has `"placeholder"`.
  - `chart.rows` equals the JSON file's rows. `y: "a, b"` becomes `["a","b"]`.
  - A project with no matching hero `<Chart/>` is left out (Review Focus 3).
  - `loadChart` with `data: "../x.json"` throws (the path-traversal guard moved from `Chart`).

  In `charts.test.tsx`: `MiniChart` root has `aria-hidden="true"` and renders no `.recharts-cartesian-axis`.
- [ ] **Step 2:** Run `pnpm test`. Expected: FAIL.
- [ ] **Step 3:** Implement. `Chart` in `mdx-components.tsx` becomes `loadChart` + `ChartView` (same output as before: existing chart tests stay green). `MiniChart` uses the same Recharts chart types with no axes, grid or tooltip, `isAnimationActive={false}`, and the series in `var(--chart-1)` (scatter included), filling its parent through `ResponsiveContainer` with `initialDimension`.
- [ ] **Step 4:** Check `globals.test.ts` still passes with the new `.project-tint` rules. If it rejects new rules, extend its allow-list, don't weaken it.
- [ ] **Step 5:** Run `pnpm test && pnpm lint`. Expected: PASS.
- [ ] **Step 6:** Commit `feat: ring project data, mini chart and project tint`.

### Task 4: The ring

**Files:**
- Create: `src/components/motion/fill-ring.ts`, `src/components/motion/project-ring.tsx`, `src/components/motion/project-ring.test.tsx`

**Interfaces:**
- Consumes: `RingProject`, `MiniChart` (Task 3).
- Produces:
  ```ts
  export function fillRing<T>(items: T[], min: number): { item: T; repeat: boolean; key: string }[];
  export function ProjectRing({ projects, minCards = 6 }: { projects: RingProject[]; minCards?: number }): JSX.Element | null;
  ```
  `ProjectRing` owns `openSlug` state and renders `ProjectRingModal` (Task 5) when it's set. Until Task 5 lands, it renders nothing for the modal.

- [ ] **Step 1: Failing tests.**
  - `fillRing([a,b], 6)` → length 6, `repeat` false only for the first `a` and `b`, keys unique. `fillRing(sevenItems, 6)` → 7, no repeats. `fillRing([], 6)` → `[]`.
  - Render with 2 projects: exactly 2 elements with role `button` and name `/Placeholder Project One/`-style names. Repeated cards have `aria-hidden="true"` and `tabIndex=-1`. Tabbing twice reaches only the 2 real cards.
  - `pointerdown` then `pointerup` at the same spot on a card calls open. `pointerdown` at (0,0) then `pointermove`/`pointerup` at (40,0) doesn't (Review Focus 1).
  - Focusing a card sets the ring's `data-paused="true"`, and blur clears it (Review Focus 2).
  - With `matchMedia('(prefers-reduced-motion: reduce)')` mocked true, `data-autoplay="false"`.
- [ ] **Step 2:** Run `pnpm test src/components/motion`. Expected: FAIL.
- [ ] **Step 3: Implement.** Port the rotation mechanics from `react-bits/rotating-cards.tsx` (keep its approach, add a `paused` input). Paused = hover ∨ focus-within ∨ drag ∨ modal open, and resume continues from the current angle. Sizes come from a `useMediaQuery("(min-width: 768px)")` hook. Each card is a `<button>` with `className="project-tint"`, inline `--tint-light/--tint-dark`, a hairline `border-border` and `bg-bg`. Inside: the `MiniChart`, then "No. NN" (muted, tabular) and the title (Archivo 500). Accessible name = title. Expose `data-paused` and `data-autoplay` on the ring root for tests.
- [ ] **Step 4:** Run tests. Expected: PASS.
- [ ] **Step 5:** Commit `feat: project ring`.

### Task 5: The modal and the morph

**Files:**
- Create: `src/components/motion/project-ring-modal.tsx`, `src/components/motion/project-ring-modal.test.tsx`
- Modify: `src/components/motion/project-ring.tsx`

**Interfaces:**
- Consumes: `RingProject`, `ChartView`.
- Produces:
  ```ts
  export function ProjectRingModal({ project, originEl, onClose }:
    { project: RingProject; originEl: HTMLElement; onClose: () => void }): JSX.Element;
  ```

- [ ] **Step 1: Failing tests.**
  - The modal has `role="dialog"`, `aria-modal="true"`, and is labelled by its heading (the title). It shows "No. 01", the overview, a `role="img"` chart named by the chart title, and the link "View the full project" with `href="/projects/placeholder-one"`.
  - "Placeholder study — synthetic data" shows for placeholder projects only.
  - On open, focus is on the close button (name "Close"). Tab from the last focusable goes back to the first, and Shift+Tab from the first goes to the last.
  - Escape calls `onClose`, and so does a backdrop click. A click inside the panel doesn't.
  - Through `ProjectRing`: Enter and Space on a card open it, and after Escape the focus is back on that card. The opened card is `visibility: hidden` while open.
  - `document.body.style.overflow === "hidden"` while open, restored after (Review Focus 4).
  - `originEl.getBoundingClientRect` is called again on close (Review Focus 5).
- [ ] **Step 2:** Run tests. Expected: FAIL.
- [ ] **Step 3: Implement.** Render in a portal to `document.body`. The backdrop is a dimmed `bg-bg/80` with a radial glow `radial-gradient(at 50% 10%, color-mix(in srgb, var(--tint) 35%, transparent), transparent 60%)` (a Modal Cards look, position from its `backdropGradientPosition` default). The panel is `bg-bg`, hairline border, no shadow or rounding, and `max-w-3xl`. Its wrapper has `.project-tint` so `ChartView` takes the project colour.

  **Morph (FLIP):** measure `originEl.getBoundingClientRect()` and the panel's final rect. Animate the panel from `{x: o.left - f.left, y: o.top - f.top, scaleX: o.width / f.width, scaleY: o.height / f.height}` (`transformOrigin: "0 0"`) to identity with Modal Cards' "normal" spring. The panel contents fade in after 60% of the move. On close, measure `originEl` again and run the move in reverse, then call `onClose`. Under reduced motion, use opacity only for 150ms.

  **Fallback:** if the morph is visibly wrong in Task 7 (cards seen edge-on morph from a sliver, etc.), switch to Modal Cards' `"scale"` from centre and record it in the final report.
- [ ] **Step 4:** Run `pnpm test`. Expected: PASS.
- [ ] **Step 5:** Commit `feat: project ring modal with morph`.

### Task 6: `/projects` page and end-to-end tests

**Files:**
- Modify: `src/app/projects/page.tsx`, `e2e/projects.spec.ts`, `e2e/motion.spec.ts`

- [ ] **Step 1: Failing e2e tests.**
  - `projects.spec.ts`: on `/projects`, the button "Placeholder Project One" (in `[data-project-ring]`) is clicked, a dialog named "Placeholder Project One" is visible with `role="img"` "Orders per month", Escape closes it, and the button is focused. The existing list links are still visible.
  - Also: with `javaScriptEnabled: false`, `[data-project-ring]` isn't visible and the list links are.
  - `motion.spec.ts`: with `reducedMotion: "reduce"`, the ring's computed transform is equal before and after a 1s wait.
- [ ] **Step 2:** Run `pnpm test:e2e e2e/projects.spec.ts e2e/motion.spec.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** `ProjectsPage` calls `getRingProjects(projects)` and renders `<ProjectRing projects={ring} />` between the intro paragraph and the `<ol>` when `ring.length > 0`. The client-only mount is a wrapper with `data-project-ring`, reserved height (`h-[420px] md:h-[640px]`, tuned in Task 7) and `noscript:hidden`. The ring renders after mount.
- [ ] **Step 4:** Run the full `pnpm test && pnpm test:e2e`. Expected: PASS.
- [ ] **Step 5:** Commit `feat: project ring on /projects`.

### Task 7: Tune in the browser, docs

**Files:**
- Modify: sizes and timings in `project-ring.tsx` / `project-ring-modal.tsx` as found, `PRODUCT.md`, `DESIGN.md`

- [ ] **Step 1:** `preview_start` `{name}` from `.claude/launch.json` (port 3001). At 1440×900 and 375×812, in light and dark mode:
  - the ring fits its reserved height and the cards don't clip;
  - the morph grows from the card and shrinks back to it;
  - the glow and the chart take the project colour, and the button and edges stay neutral;
  - focus rings are visible;
  - toggling the theme with the modal open recolours it.

  Take screenshots as proof.
- [ ] **Step 2:** Decide morph vs. fallback (Task 5 Step 3), then apply.
- [ ] **Step 3:** Docs:
  - In DESIGN.md, add a "Project ring" component entry, and add one line in Named Rules recording that each project's own colour tints its charts and its modal glow inside the ring (an exception to the Plate Rule and "never cards", agreed 2026-12-03).
  - In PRODUCT.md, add one line under Brand Commitments.
- [ ] **Step 4:** Run `pnpm lint && pnpm test && pnpm test:e2e`. Expected: PASS.
- [ ] **Step 5:** Commit `docs: record project ring and per-project colour`.
