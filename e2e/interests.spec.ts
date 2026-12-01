import { expect, test } from "@playwright/test";

test("hot sauce page shows chart and all items", async ({ page }) => {
  const res = await page.goto("/interests/hot-sauce");
  expect(res?.status()).toBe(200);
  await expect(page.getByRole("img", { name: "Heat vs rating" })).toBeVisible();
  expect(await page.getByRole("list").last().getByRole("listitem").count()).toBe(6);
});

test("every gallery img has non-empty alt", async ({ page }) => {
  const res = await page.goto("/interests/sports");
  expect(res?.status()).toBe(200);
  const alts = await page.locator("main img").evaluateAll((imgs) => imgs.map((i) => i.getAttribute("alt")));
  expect(alts).toHaveLength(4);
  for (const alt of alts) expect((alt ?? "").trim()).not.toBe("");
});
