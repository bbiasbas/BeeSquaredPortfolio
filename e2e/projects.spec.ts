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

test.describe("project ring", () => {
  // Reduced motion holds the ring still, so the card is a stable click target.
  test.use({ reducedMotion: "reduce" });

  test("a card opens its modal, Escape closes it and returns focus", async ({ page }) => {
    await page.goto("/projects");
    const card = page.locator("[data-project-ring]").getByRole("button", { name: "Placeholder Project One" });
    await card.click();
    const dialog = page.getByRole("dialog", { name: "Placeholder Project One" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("img", { name: "Orders per month" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(card).toBeFocused();
    await expect(page.getByRole("link", { name: /Placeholder Project One/ }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /Placeholder Project Two/ }).first()).toBeVisible();
  });

  test("a card reached by Tab opens on Enter, and Escape puts focus back on it", async ({ page }) => {
    await page.goto("/projects");
    const ring = page.locator("[data-project-ring]");
    await expect(ring.getByRole("button", { name: "Placeholder Project One" })).toBeVisible();
    const focusedCard = ring.locator("button:focus");
    let name: string | null = null;
    for (let i = 0; i < 40 && !name; i++) {
      await page.keyboard.press("Tab");
      if ((await focusedCard.count()) > 0) name = await focusedCard.getAttribute("aria-label");
    }
    expect(name).toMatch(/^Placeholder Project (One|Two)$/);
    const card = ring.getByRole("button", { name: name! });
    await expect(card).toBeFocused();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: name! });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(card).toBeFocused();
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the ring is hidden and the list still works", async ({ page }) => {
    await page.goto("/projects");
    await expect(page.locator("[data-project-ring]")).toBeHidden();
    await expect(page.getByRole("link", { name: /Placeholder Project One/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Placeholder Project Two/ })).toBeVisible();
  });
});
