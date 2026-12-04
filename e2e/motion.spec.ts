import { expect, test, type Page } from "@playwright/test";

// Running `develop` animations on the lead plate, counted once Recharts has inserted its svg
// (the svg only exists after hydration, and that is where the animation attaches).
async function developAnimations(page: Page) {
  const svg = page.locator("[data-plates] > :first-child svg").first();
  await svg.waitFor({ state: "attached" });
  return svg.evaluate(
    (el) =>
      el
        .closest("[data-plates]")!
        .getAnimations({ subtree: true })
        .filter((a) => (a as CSSAnimation).animationName === "develop").length,
  );
}

test("reduced motion shows final hero state immediately", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1).toBeVisible({ timeout: 100 });
  await expect(h1).toHaveCSS("opacity", "1", { timeout: 100 });
  // The plate is the hero entrance: with reduced motion it is finished from the start.
  await expect(page.getByRole("img", { name: "Practice vs score" })).toBeVisible({ timeout: 100 });
  expect(await developAnimations(page)).toBe(0);
});

test("without reduced motion the plate develops in", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  expect(await developAnimations(page)).toBeGreaterThanOrEqual(1);
});

test("hovering a checklist row swaps the plate and wall label", async ({ page }) => {
  await page.goto("/");
  const label = page.getByRole("heading", { level: 2, name: "Placeholder Project One" });
  await expect(label).toHaveCount(0);
  await page.getByRole("region", { name: "Works" }).getByRole("link", { name: "Placeholder Project One" }).hover();
  await expect(label).toBeVisible();
  await expect(page.getByRole("img", { name: "Orders per month" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Practice vs score" })).toBeHidden();
});

test("reduced motion holds the project ring still", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/projects");
  const ring = page.locator("[data-project-ring] [data-paused]").first();
  await expect(ring.getByRole("button", { name: "Placeholder Project One" })).toBeVisible();
  const transform = () => ring.evaluate((el) => getComputedStyle(el.firstElementChild!).transform);
  const before = await transform();
  await page.waitForTimeout(1000);
  expect(await transform()).toBe(before);
});

test("the project ring rotates when motion is allowed", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/projects");
  const ring = page.locator("[data-project-ring] [data-paused]").first();
  await expect(ring.getByRole("button", { name: "Placeholder Project One" })).toBeVisible();
  // The mouse stays at its default (0,0), away from the ring, so hover cannot pause it.
  const transform = () => ring.evaluate((el) => getComputedStyle(el.firstElementChild!).transform);
  const before = await transform();
  await page.waitForTimeout(1000);
  expect(await transform()).not.toBe(before);
});
