# bee-squared.org

Personal portfolio site (Next.js App Router).

## Setup

```sh
corepack enable
pnpm i
cp .env.example .env.local
pnpm dev
```

`pnpm build` needs `NEXT_PUBLIC_R2_BASE_URL` set (the `cp` above provides the variable; fill in the media host).

Other scripts: `pnpm build`, `pnpm lint`, `pnpm test` (Vitest), `pnpm test:e2e` (Playwright).

## Before launch

1. Set `NEXT_PUBLIC_R2_BASE_URL` to the media host, including `https://`. `pnpm build` fails without it, by design.
2. Upload the photos to R2 under the exact `file` keys in `content/interests/sports-gallery.json`, or replace those entries. Otherwise `/interests/sports` shows broken images.
3. Set `NEXT_PUBLIC_GISCUS_REPO_ID` and `NEXT_PUBLIC_GISCUS_CATEGORY_ID`. Without both, comments silently don't render.
4. Confirm `email` and `socials` in `src/config/site.ts`, then update the expected `mailto:` in `e2e/shell.spec.ts`.
5. Replace the placeholder projects and hot sauces.
6. Run `pnpm exec playwright install` once. `pnpm test:e2e` builds fresh and serves it on port 3100, which must be free; it never reuses a running server.
