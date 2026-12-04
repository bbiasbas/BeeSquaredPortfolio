# Product

<!-- impeccable:product-schema 1 -->

> Written without an interview: no human was available in the session that ran `init`. Every fact below comes from `docs/superpowers/specs/2026-11-30-portfolio-v1-design.md` (agreed with the owner 2026-11-30). Lines marked *(inferred)* are reasonable readings of that spec, not confirmed answers.

## Platform

web

## Users

- Primary: people evaluating the owner's data-analytics work, such as hiring managers, collaborators and peers, who arrive from a link and want to see what the owner can do with data. *(inferred from "a personal brand built around data-analytics projects")*
- Secondary: readers who want to follow along, comment on projects (Giscus) or subscribe on Substack.

## Product Purpose

A personal brand built around data-analytics projects. Projects lead; the blog is secondary and lives on Substack. Community forms around the work: comments on projects, subscriptions on Substack. Success is a visitor reading a case study through to its findings, then commenting or subscribing. *(success definition inferred)*

## Positioning

The site is the owner's own analytical work shown in full: each case study runs Question → Data → Method → Findings → What I'd do next, with the charts inline. A neighbouring portfolio cannot copy the owner's questions, data and findings.

## Operating Context

- Case studies are MDX files in the repo, frontmatter `title, slug, summary, date, status, tags, tools, dataSources, repoUrl, liveUrl?, datasetUrl?, heroChart`.
- Charts: Recharts for common charts, visx for special pieces, both coloured from the same CSS variables.
- Blog posts come from `https://bsquaredanalysis.substack.com/feed` via ISR.
- Interests: a hot-sauce list (heat vs rating chart) and a sports photo gallery (owner's photos, Cloudflare R2).

## Capabilities and Constraints

- Pages: Home, Projects (index + case studies), Blog, Interests, About.
- v1 has no auth, no database, no API routes, no contact form (About uses `mailto:` and social links).
- Motion (react-bits) limited to the hero entrance and one or two standout moments; the blog stays calm.
- Light and dark themes from day one.

## Brand Commitments

- Name: bee-squared (bee-squared.org; Substack "bsquaredanalysis"). The name carries no theme: no bees, honeycomb or hexagons.
- Direction pinned by the owner: editorial; technical/data accents only inside data visuals.
- Each project has its own colour pair (light and dark), used only in the /projects ring: its chart series and the modal glow.
- References (craft bar, not a world to copy): breakpoint-club.com, apple.com, gucci.com.

## Evidence on Hand

- No real projects yet: two placeholder case studies until real projects are chosen. They must be labelled as placeholders, never presented as real findings.
- The Substack feed has 0 posts; the blog's launch-day view is a designed "posts coming soon" empty state.
- No testimonials, clients, metrics or press exist. Do not invent any.

## Product Principles

1. The work leads. Projects come before biography, blog or interests.
2. Show the analysis, don't claim skill. Charts and findings carry the argument.
3. Data styling belongs to data. Technical accents live inside charts, not in the page chrome.
4. Calm reading. Long case studies must be comfortable to read in either theme.
