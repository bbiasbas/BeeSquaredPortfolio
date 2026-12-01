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
