import { expect, test } from "@playwright/test";

test("reduced motion shows final hero state immediately", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1).toBeVisible({ timeout: 100 });
  await expect(h1).toHaveCSS("opacity", "1", { timeout: 100 });
  // The plate is the hero entrance: with reduced motion it is finished from the start.
  const plate = page.getByRole("img", { name: "Practice vs score" });
  await expect(plate).toBeVisible({ timeout: 100 });
  expect(await plate.evaluate((el) => el.closest("[data-plates]")?.getAnimations({ subtree: true }).length ?? -1)).toBe(0);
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
