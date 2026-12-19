import { defineConfig } from "@playwright/test";

// Own port and never reuse: a dev or stale server on :3000 must not stand in for the build under test.
const url = "http://localhost:3100";

export default defineConfig({
  testDir: "e2e",
  use: { baseURL: url },
  webServer: {
    command: "pnpm build && pnpm start -p 3100",
    url,
    reuseExistingServer: false,
    timeout: 180_000,
    env: { ...(process.env as Record<string, string>), NEXT_PUBLIC_R2_BASE_URL: "https://media.bee-squared.org" },
  },
});
