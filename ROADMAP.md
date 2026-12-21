# BeeSquaredPortfolio Roadmap

Source for bee-squared.org, a personal portfolio built around data-analytics case studies, with a Substack-fed blog and an interests section (Next.js, Tailwind, MDX). As of December 2026 the full v1 site is built in an open pull request (#1), but it is not merged. The default branch holds this roadmap and the design spec and plan. Production deployment has not been verified.

## Done

- v1 design spec and implementation plan (docs/superpowers/)
## Implemented in [open PR #1](https://github.com/bbiasbas/BeeSquaredPortfolio/pull/1), not on the default branch

- Next.js 16 app with light and dark design tokens and a theme toggle (#1)
- MDX project case studies and JSON interests, validated with zod (#1)
- Themed Recharts chart kit with screen-reader tables and no-JS fallbacks (#1)
- Projects index with a 3D "project ring" and modal, plus case-study pages with Giscus comments (#1)
- Blog page that reads the Substack RSS feed hourly, with an empty state for zero posts (#1)
- Hot sauce list with chart, sports gallery served from R2, Home and About pages (#1)
- Vitest unit tests and Playwright e2e tests, including a reduced-motion check (#1)

## Now

- [ ] Review and merge the v1 pull request (#1)
- [ ] Replace the placeholder email `hello@bee-squared.org` in `src/config/site.ts` (#1, before launch)
- [ ] Deploy: Vercel project and env vars, DNS from GoDaddy to Cloudflare, R2 bucket for photos, GitHub Discussions and the Giscus app (plan Task 11)
- [ ] Check the live site: HTTPS, `www` redirect, `/blog` empty state, R2 images, Giscus on a case study (plan Task 11, step 6)

## Next

- [ ] Replace the two placeholder case studies with real projects (#1, before launch)
- [ ] Make the mobile nav work before hydration and without JavaScript (#1, known minors)
- [ ] Check that Substack post URLs use an `http(s)` scheme (#1, known minors)
- [ ] Stop the shell e2e test from hard-coding the placeholder email (#1, known minors)
- [ ] Clearer errors: name the file in the `mdx-components` JSON.parse error, and explain unquoted YAML dates (#1, known minors)
- [ ] Remove the unused scaffold SVGs from `public/` (#1, known minors)
- [ ] Add CI that runs lint, unit tests, build and e2e on pull requests (no workflow exists yet)

## Later

- [ ] More interest lists: Television, Books, Games, Cooking, with automatic feeds for the most-updated one (spec, v2 roadmap)
- [ ] Contact form and site analytics (spec, v2 roadmap)
- [ ] Substack custom domain `blog.bee-squared.org` (spec, v2 roadmap)
- [ ] A live-data project, which needs API routes and a database (spec, v2 roadmap)
- [ ] Draggable map-style gallery (spec, v2 roadmap)
