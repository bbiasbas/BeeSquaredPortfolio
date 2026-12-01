# bee-squared.org v1 — Design Spec

Agreed 2026-11-30 in a grilling session. This is the source of truth for the v1 plan.

## Purpose

A personal brand built around data-analytics projects. Projects lead; the blog is secondary and lives on Substack. Community forms around the work: comments on projects, subscriptions on Substack.

## Stack

- Next.js (App Router), TypeScript, Tailwind v4, pnpm.
- Content: MDX files in the repo for project case studies; JSON data files for interests.
- Charts: Recharts for common charts; visx for special pieces. Both take colours from the same CSS variables so light/dark is set once.
- Motion: react-bits, limited to the hero entrance and one or two standout moments. Blog page stays calm.
- Hosting: Vercel. DNS moves GoDaddy → Cloudflare (nameserver switch), records point to Vercel. Gallery photos in Cloudflare R2.
- v1 has no auth, no database, no API routes. Structure code so they can be added later.

## Pages (v1)

1. **Home** — hero and composition decided by the design skills (impeccable + taste-skill).
2. **Projects** — index + case-study pages. Two placeholder case studies until real projects are chosen.
   - Frontmatter: `title, slug, summary, date, status, tags, tools, dataSources, repoUrl, liveUrl?, datasetUrl?, heroChart`.
   - Body sections in order: Question → Data → Method → Findings → What I'd do next.
   - Charts inline as MDX components. Giscus comments at the end.
3. **Blog** — styled intro, Substack subscribe embed, latest posts (title, date, excerpt, cover image) from `https://bsquaredanalysis.substack.com/feed`, refreshed on a timer (ISR). Feed currently has 0 posts, so a designed "posts coming soon" empty state is required and is the launch-day view.
4. **Interests** — Hot sauce list (structured fields + heat-vs-rating chart) and Sports gallery (owner's photos in R2). One small chart per list.
5. **About** — `mailto:` and social links. No contact form in v1.

## Design process

1. `impeccable` sets direction and writes `DESIGN.md`. Direction: editorial; technical/data accents only inside data visuals; light and dark from day one. References: breakpoint-club.com, apple.com, gucci.com. Theme: none — "bee-squared" is just a name.
2. Build pages against `DESIGN.md` using `taste-skill` rules for copy and layout.
3. Add react-bits motion last.
4. Finish with `taste-skill`'s browser finish gate and an `impeccable` finish review.

The hero centerpiece and which Break Point traits to borrow (numbered sections, italic accent words, minimal nav, etc.) are delegated to the design skills.

## v2 roadmap (out of scope)

- Interests: Television, Books, Games, Cooking; automatic feeds for the most-updated list.
- Contact form.
- Analytics.
- Substack custom domain (`blog.bee-squared.org`, $50 one-time).
- A live-data standout project (API routes + database).
- Draggable map-style gallery.
- Newsletter beyond Substack.
