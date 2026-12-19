import { expect, test } from "@playwright/test";

test("every nav link resolves 200", async ({ page, request }) => {
  await page.goto("/");
  const links = page.getByRole("banner").getByRole("navigation", { name: "Main" }).getByRole("link");
  await expect(links).toHaveText(["Home", "Projects", "Blog", "Interests", "About"]);
  for (const href of await links.evaluateAll((as) => as.map((a) => a.getAttribute("href")))) {
    expect((await request.get(href!)).status(), href!).toBe(200);
  }
});

test("about has mailto link", async ({ page }) => {
  const res = await page.goto("/about");
  expect(res?.status()).toBe(200);
  await expect(page.locator("main a[href^='mailto:']")).toHaveAttribute("href", "mailto:hello@bee-squared.org");
});

test("theme toggle switches data-theme and persists on reload", async ({ page }) => {
  await page.goto("/");
  const html = page.locator("html");
  const toggle = page.getByRole("banner").getByRole("button", { name: /^Switch to (dark|light) theme$/ });
  const target = (await toggle.getAttribute("aria-label"))!.includes("dark") ? "dark" : "light";
  await toggle.click();
  await expect(html).toHaveAttribute("data-theme", target);
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", target);
});
