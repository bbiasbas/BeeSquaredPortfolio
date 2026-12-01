# bee-squared.org v1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a personal portfolio at bee-squared.org whose data-analytics case studies lead, with a Substack-fed blog landing page, a Hot sauce list, a Sports gallery and an About page.

**Architecture:** A static-first Next.js App Router site. Content is MDX/JSON in `content/`, loaded and validated by a small `src/lib/content` layer using zod. Charts are thin themed wrappers over Recharts (visx only for bespoke pieces), coloured from CSS variables defined once in `DESIGN.md`/`globals.css`. The blog page reads the Substack RSS feed server-side with ISR. There are no API routes, auth or database.

**Tech Stack:** Next.js (App Router, current stable via `create-next-app@latest`), React, TypeScript, Tailwind v4, pnpm, next-mdx-remote, gray-matter, zod, fast-xml-parser, Recharts, visx, react-bits, @giscus/react, Vitest + Testing Library, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-30-portfolio-v1-design.md`

## Global Constraints

- Node 22 (installed: v22.23.2). pnpm via `corepack enable` (pnpm is not installed yet).
- No API routes, auth or database in v1.
- Light and dark themes from day one. Every colour, including chart colours, comes from CSS variables in `src/app/globals.css`.
- Motion (react-bits) only on the hero entrance and at most two other moments. None on `/blog`. All motion respects `prefers-reduced-motion: reduce`.
- No bee, honeycomb or hexagon theme. "bee-squared" is only a name.
- Substack feed URL: `https://bsquaredanalysis.substack.com/feed`. Subscribe embed: `https://bsquaredanalysis.substack.com/embed`.
- Case-study section order: Question → Data → Method → Findings → What I'd do next.
- Gallery images live in Cloudflare R2. The public base URL comes from env `NEXT_PUBLIC_R2_BASE_URL`.
- Design decisions (type, palette, hero, layout traits) come from `DESIGN.md` written by the `impeccable` skill, not from this plan.

## Review Focus

- **Substack feed empty, down or malformed:** `/blog` still renders with the designed "posts coming soon" state; the build never fails because of the feed. (Task 6 tests.)
- **Post without a cover image or excerpt:** the card renders without a broken image or the text "undefined". (Task 6 test.)
- **Unknown project slug:** `/projects/does-not-exist` returns a 404, not a 500. (Task 5 e2e.)
- **Invalid content file** (missing required frontmatter, bad date): the build fails with a message naming the file and field, instead of rendering a broken page. (Task 3 test.)
- **Charts in dark mode:** axis, grid and series colours switch with the theme, and no hard-coded hex appears in chart code. (Task 4 test.)

---

### Task 1: Scaffold the project

**Files:**
- Create: the `create-next-app` output (`src/app/*`, `package.json`, `tsconfig.json`, etc.)
- Create: `vitest.config.ts`, `vitest.setup.ts`, `playwright.config.ts`, `e2e/smoke.spec.ts`
- Create: `.env.example`
- Modify: `README.md`

**Interfaces:**
- Produces: scripts `pnpm dev`, `pnpm build`, `pnpm test` (Vitest), `pnpm test:e2e` (Playwright), `pnpm lint`. Path alias `@/*` → `src/*`.

- [ ] **Step 1:** Run `corepack enable`, then `pnpm dlx create-next-app@latest . --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-pnpm`. The repo is empty apart from `docs/`, so allow the existing folder.
- [ ] **Step 2:** Add dev dependencies `vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @playwright/test`. Configure Vitest with the jsdom environment and the `@` alias. Configure Playwright with `webServer: pnpm build && pnpm start` on port 3000.
- [ ] **Step 3:** Write `e2e/smoke.spec.ts`: `test('home renders', …)` visits `/` and expects HTTP 200 and a visible `<h1>`.
- [ ] **Step 4:** Run `pnpm build && pnpm test:e2e`. Expected: PASS.
- [ ] **Step 5:** Write `.env.example` with `NEXT_PUBLIC_R2_BASE_URL=` and `NEXT_PUBLIC_GISCUS_REPO_ID=` and `NEXT_PUBLIC_GISCUS_CATEGORY_ID=`. Replace `README.md` with setup steps (`corepack enable`, `pnpm i`, `pnpm dev`).
- [ ] **Step 6:** Commit `chore: scaffold Next.js app with test tooling`.

---

### Task 2: Design system (impeccable)

**Files:**
- Create: `DESIGN.md` (and any sidecar impeccable writes)
- Modify: `src/app/globals.css` (tokens for `:root` and `[data-theme="dark"]` / `prefers-color-scheme`)
- Modify: `src/app/layout.tsx` (fonts through `next/font`, a no-flash theme script)
- Create: `src/components/theme-toggle.tsx`
- Test: `src/app/globals.test.ts`

**Interfaces:**
- Produces: CSS variables used by every later task. At minimum: `--color-bg`, `--color-fg`, `--color-muted`, `--color-accent`, `--color-border`, `--chart-1` … `--chart-6`, `--chart-axis`, `--chart-grid`. impeccable may add more but must keep these names.
- Produces: `<ThemeToggle />` (client). It sets `data-theme` on `<html>` and stores the choice in `localStorage` key `theme` inside try/catch. With no stored choice, the theme follows the system setting.

- [ ] **Step 1:** Invoke the `impeccable` skill to set direction and write `DESIGN.md`. Give it the spec's Design process section verbatim, including the three reference sites. It decides the hero centerpiece and which Break Point traits to borrow.
- [ ] **Step 2:** Write the failing test `globals.test.ts`: read `globals.css` as text and assert every variable name listed above is defined both in the light block and in the dark block.
- [ ] **Step 3:** Run `pnpm test globals`. Expected: FAIL.
- [ ] **Step 4:** Implement the tokens, fonts and `ThemeToggle` from `DESIGN.md`.
- [ ] **Step 5:** Run `pnpm test globals`. Expected: PASS.
- [ ] **Step 6:** Commit `feat: design system tokens, fonts and theme toggle`.

---

### Task 3: Content layer

**Files:**
- Create: `src/lib/content/schemas.ts`, `src/lib/content/projects.ts`, `src/lib/content/interests.ts`
- Create: `content/projects/placeholder-one.mdx`, `content/projects/placeholder-two.mdx` (plus `data/*.json` beside each)
- Create: `content/interests/hot-sauce.json`, `content/interests/sports-gallery.json`
- Test: `src/lib/content/content.test.ts`

**Interfaces:**
- Produces:
  - `ProjectFrontmatter` (zod), fields `title: string, slug: string, summary: string, date: string (ISO), status: "draft" | "in-progress" | "complete", tags: string[], tools: string[], dataSources: string[], repoUrl: url, liveUrl?: url, datasetUrl?: url, heroChart: string`.
  - `getProjects(): Promise<Project[]>`, sorted by `date` descending. Drafts are excluded when `NODE_ENV === "production"`. `Project = ProjectFrontmatter & { body: string }`.
  - `getProject(slug: string): Promise<Project | null>`.
  - `HotSauce` (zod): `name, maker, pepper, heat: 1–10 int, rating: 1–10 number, scoville?: number, tried: ISO date, notes?: string`. `getHotSauces(): HotSauce[]`, sorted by rating descending.
  - `GalleryPhoto` (zod): `file: string` (key inside R2), `alt: string` (required, non-empty), `caption?, sport: string, date: ISO, width: int, height: int`. `getSportsGallery(): GalleryPhoto[]`, sorted by date descending.
- Parsing uses `gray-matter` for MDX frontmatter. A validation failure throws `Error("<file>: <field> <zod message>")`.

- [ ] **Step 1:** Write failing tests:
  - `getProjects returns both placeholders newest first`
  - `invalid frontmatter throws naming file and field`: use a fixture dir with a file that has no `title`, and expect the message to match `/no-title\.mdx: title/`
  - `getProject returns null for unknown slug`
  - `hot sauce rejects heat 11`
  - `gallery photo requires non-empty alt`
- [ ] **Step 2:** Run `pnpm test content`. Expected: FAIL.
- [ ] **Step 3:** Implement the schemas and loaders. Loaders take an optional `dir` argument so tests can point at fixtures.
- [ ] **Step 4:** Write the two placeholder case studies, each with all five section headings and one chart reference. Write 6 hot sauces and 4 gallery entries (placeholder R2 keys).
- [ ] **Step 5:** Run `pnpm test content`. Expected: PASS.
- [ ] **Step 6:** Commit `feat: validated content layer for projects and interests`.

---

### Task 4: Themed chart kit

**Files:**
- Create: `src/components/charts/theme.ts`, `src/components/charts/bar-chart.tsx`, `src/components/charts/line-chart.tsx`, `src/components/charts/scatter-chart.tsx`, `src/components/charts/index.ts`
- Test: `src/components/charts/charts.test.tsx`

**Interfaces:**
- Consumes: the CSS variables from Task 2.
- Produces (all client components):
  - `chartTheme`: `{ series: string[] /* "var(--chart-1)"… */, axis: "var(--chart-axis)", grid: "var(--chart-grid)" }`
  - `<BarChart data: Record<string, unknown>[] x: string y: string | string[] title: string />`
  - `<LineChart …same props… />`
  - `<ScatterChart data x y label?: string xLabel yLabel title />`
  - Every chart renders a `<figure>` with a `<figcaption>` holding `title`, and `role="img"` with `aria-label={title}` on the chart container.
- visx is installed here but used only for bespoke pieces (for example the hero, if `DESIGN.md` calls for it). Such pieces also read `chartTheme`.

- [ ] **Step 1:** Write failing tests:
  - `each chart renders figcaption and aria-label`
  - `no hex colours in chart source`: read every file in `src/components/charts/` and assert there is no match for `/#[0-9a-fA-F]{3,8}\b/`
- [ ] **Step 2:** Run `pnpm test charts`. Expected: FAIL.
- [ ] **Step 3:** Run `pnpm add recharts @visx/scale @visx/shape @visx/group @visx/axis` and implement the wrappers.
- [ ] **Step 4:** Run `pnpm test charts`. Expected: PASS.
- [ ] **Step 5:** Commit `feat: themed chart kit`.

---

### Task 5: Projects pages and Giscus

**Files:**
- Create: `src/app/projects/page.tsx`, `src/app/projects/[slug]/page.tsx`, `src/app/projects/[slug]/not-found.tsx`
- Create: `src/components/mdx-components.tsx`, `src/components/project-card.tsx`, `src/components/comments.tsx`
- Test: `e2e/projects.spec.ts`

**Interfaces:**
- Consumes: `getProjects`, `getProject` (Task 3); chart components (Task 4).
- Produces: `<Comments term={slug} />` (client), which wraps `@giscus/react` with `repo="bbiasbas/BeeSquaredPortfolio"`, `mapping="specific"`, ids from env, and a theme that follows `data-theme`. It renders nothing when the env ids are missing.
- `[slug]/page.tsx` exports `generateStaticParams` from `getProjects()` and sets `dynamicParams = false`. It renders MDX through `next-mdx-remote/rsc` with `mdxComponents` (charts registered by name). It shows a links row for `repoUrl`, `liveUrl` and `datasetUrl`, showing only the ones present.

- [ ] **Step 1:** Write failing e2e tests:
  - `projects index lists both placeholders`
  - `case study shows the five section headings in order`
  - `unknown slug returns 404`
  - `dataset link appears only when datasetUrl set`
- [ ] **Step 2:** Run `pnpm build && pnpm test:e2e projects`. Expected: FAIL.
- [ ] **Step 3:** Implement the pages, following `DESIGN.md` and `taste-skill` rules for layout and copy.
- [ ] **Step 4:** Run the tests again. Expected: PASS.
- [ ] **Step 5:** Commit `feat: projects index, case studies and comments`.

---

### Task 6: Blog landing page (Substack)

**Files:**
- Create: `src/lib/substack.ts`, `src/app/blog/page.tsx`, `src/components/post-card.tsx`
- Create: `src/lib/__fixtures__/feed-two-posts.xml`, `src/lib/__fixtures__/feed-empty.xml`
- Test: `src/lib/substack.test.ts`, `src/components/post-card.test.tsx`

**Interfaces:**
- Produces:
  - `type SubstackPost = { title: string; url: string; date: string; excerpt: string | null; coverImage: string | null }`
  - `parseFeed(xml: string): SubstackPost[]`: newest first, using `fast-xml-parser`. The cover image comes from `<enclosure url>`. The excerpt comes from `<description>` with HTML stripped.
  - `getSubstackPosts(limit = 6): Promise<SubstackPost[]>`: `fetch(FEED_URL, { next: { revalidate: 3600 } })`. It returns `[]` on a non-OK status, a network error or a parse error, and never throws.
- `/blog` sets `export const revalidate = 3600`. It renders the intro, the subscribe `<iframe src="https://bsquaredanalysis.substack.com/embed">` with a `title`, then either the post cards or the "posts coming soon" empty state designed per `DESIGN.md`. No react-bits on this page.

- [ ] **Step 1:** Write failing tests:
  - `parseFeed returns two posts newest first with cover and excerpt`
  - `parseFeed returns [] for empty channel`
  - `getSubstackPosts returns [] when fetch rejects` (mock `fetch`)
  - `getSubstackPosts returns [] on 500`
  - `PostCard without cover or excerpt renders no img and no "undefined"`
- [ ] **Step 2:** Run `pnpm test substack post-card`. Expected: FAIL.
- [ ] **Step 3:** Run `pnpm add fast-xml-parser` and implement. Add `substackcdn.com` to `images.remotePatterns` in `next.config.ts`.
- [ ] **Step 4:** Run the tests again. Expected: PASS.
- [ ] **Step 5:** Commit `feat: Substack-fed blog landing page`.

---

### Task 7: Interests (Hot sauce + Sports gallery)

**Files:**
- Create: `src/app/interests/page.tsx`, `src/app/interests/hot-sauce/page.tsx`, `src/app/interests/sports/page.tsx`
- Create: `src/lib/r2.ts`
- Modify: `next.config.ts` (`images.remotePatterns` for the R2 host)
- Test: `src/lib/r2.test.ts`, `e2e/interests.spec.ts`

**Interfaces:**
- Consumes: `getHotSauces`, `getSportsGallery` (Task 3); `ScatterChart` (Task 4).
- Produces: `r2Url(file: string): string`, which joins `NEXT_PUBLIC_R2_BASE_URL` and `file` with exactly one `/`. It throws if the env var is unset in production.
- Hot sauce page: a `ScatterChart` with `x="heat"`, `y="rating"`, `label="name"`, titled "Heat vs rating", above the list. Sports page: a `next/image` grid using `width`/`height` from the data, so there is no layout shift.

- [ ] **Step 1:** Write failing tests:
  - `r2Url joins with single slash` (cases: base with and without a trailing `/`, file with and without a leading `/`)
  - e2e `hot sauce page shows chart and all items`
  - e2e `every gallery img has non-empty alt`
- [ ] **Step 2:** Run the tests. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5:** Commit `feat: interests hot sauce list and sports gallery`.

---

### Task 8: Site shell, Home and About

**Files:**
- Create: `src/config/site.ts`, `src/components/site-header.tsx`, `src/components/site-footer.tsx`
- Modify: `src/app/layout.tsx`, `src/app/page.tsx`
- Create: `src/app/about/page.tsx`
- Test: `e2e/shell.spec.ts`

**Interfaces:**
- Produces: `siteConfig = { name: "bee-squared", url: "https://bee-squared.org", email: string, socials: { label: string; href: string }[], nav: { label: string; href: string }[] }`, with nav order Home, Projects, Blog, Interests, About. The owner fills in `email` and `socials`. Metadata (title template, Open Graph) is built from `siteConfig`.
- Home features the latest projects through `getProjects()` and links to `/blog` and `/interests`. Hero composition per `DESIGN.md`.

- [ ] **Step 1:** Write failing e2e tests:
  - `every nav link resolves 200`
  - `about has mailto link`
  - `theme toggle switches data-theme and persists on reload`
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement, using `taste-skill` for copy and layout.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit `feat: site shell, home and about`.

---

### Task 9: Motion (react-bits)

**Files:**
- Create: `src/components/motion/*` (react-bits components copied in through their CLI or source, using the TS + Tailwind variants)
- Modify: hero in `src/app/page.tsx`, plus at most two other places chosen with the design skills (never `/blog`)
- Test: `e2e/motion.spec.ts`

- [ ] **Step 1:** Write the failing e2e test `reduced motion shows final hero state immediately`: use `page.emulateMedia({ reducedMotion: 'reduce' })` and assert the hero `<h1>` is visible with `opacity: 1` within 100 ms of load.
- [ ] **Step 2:** Run. Expected: FAIL (or PASS if there's no motion yet; either way, keep it as a guard).
- [ ] **Step 3:** Add the hero entrance and the standout moments. Each component checks `prefers-reduced-motion` and renders its final state when it's set.
- [ ] **Step 4:** Run `pnpm test:e2e`. Expected: all PASS.
- [ ] **Step 5:** Commit `feat: hero entrance and standout motion`.

---

### Task 10: Finish gate

- [ ] **Step 1:** Run the `design-taste-frontend` finish gate in a real browser across all routes, in light and dark, at 375 px and desktop widths. Fix what it flags.
- [ ] **Step 2:** Dispatch the `impeccable:impeccable-finish-reviewer` agent against `DESIGN.md`. Fix material items.
- [ ] **Step 3:** Run the `web-design-guidelines` review for accessibility. Fix failures.
- [ ] **Step 4:** Run `pnpm lint && pnpm test && pnpm build && pnpm test:e2e`. Expected: all green.
- [ ] **Step 5:** Commit `chore: finish-gate fixes`.

---

### Task 11: Deploy (needs the owner at several steps)

These are account actions. The agent prepares and verifies, and the owner clicks.

- [ ] **Step 1 (owner):** Create a Vercel project from `bbiasbas/BeeSquaredPortfolio` and set the env vars from `.env.example`.
- [ ] **Step 2 (owner):** Add the domain to Cloudflare (free plan), then switch the nameservers at GoDaddy to Cloudflare's. Wait for Cloudflare to report the zone as active.
- [ ] **Step 3 (owner):** In Cloudflare DNS, add the records Vercel shows for `bee-squared.org` and `www`, as DNS only (grey cloud). Add both domains in Vercel, with `www` redirecting to the apex.
- [ ] **Step 4 (owner):** Create an R2 bucket with a public custom domain (for example `media.bee-squared.org`), upload the sports photos, and set `NEXT_PUBLIC_R2_BASE_URL`.
- [ ] **Step 5 (owner):** Enable Discussions on the GitHub repo, install the giscus app, and copy the repo and category ids into Vercel env vars.
- [ ] **Step 6:** Verify: `https://bee-squared.org` returns 200 over HTTPS, `www` redirects, `/blog` shows the empty state (or posts), the gallery images load from R2, and Giscus loads on a case study.
