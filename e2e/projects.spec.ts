import { expect, test } from "@playwright/test";

test("projects index lists both placeholders", async ({ page }) => {
  const res = await page.goto("/projects");
  expect(res?.status()).toBe(200);
  await expect(page.getByRole("link", { name: /Placeholder Project One/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Placeholder Project Two/ })).toBeVisible();
});

test("case study shows the five section headings in order", async ({ page }) => {
  const res = await page.goto("/projects/placeholder-one");
  expect(res?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Placeholder Project One");
  await expect(page.getByRole("article").getByRole("heading", { level: 2 })).toHaveText([
    /Question$/,
    /Data$/,
    /Method$/,
    /Findings$/,
    /What I.d do next$/,
  ]);
});

test("unknown slug returns 404", async ({ page }) => {
  const res = await page.goto("/projects/no-such-project");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("link", { name: "See all projects" })).toBeVisible();
});

test("dataset link appears only when datasetUrl set", async ({ page }) => {
  await page.goto("/projects/placeholder-one");
  await expect(page.getByRole("link", { name: /dataset/i })).toHaveAttribute(
    "href",
    "https://example.com/placeholder-one/dataset.csv",
  );
  await page.goto("/projects/placeholder-two");
  await expect(page.getByRole("link", { name: /code/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /dataset/i })).toHaveCount(0);
});
