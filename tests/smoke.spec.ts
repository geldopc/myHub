import { test, expect } from "@playwright/test";

test("renders navbar with hub title", async ({ page }) => {
  await page.goto("");
  await expect(page.locator("#navbar")).toBeVisible();
  await expect(page.locator("#navbar")).toContainText("Hub");
});

test("renders home page", async ({ page }) => {
  await page.goto("");
  await expect(page.locator("#home")).toBeVisible();
});

test("theme toggle works", async ({ page }) => {
  await page.goto("");
  const html = page.locator("html");
  await expect(html).toHaveClass(/dark/);
  await page.locator("#theme-toggle").click();
  await expect(html).not.toHaveClass(/dark/);
});

test("status filters render inside the header dock and filter projects", async ({ page }) => {
  await page.goto("");
  const dock = page.locator("#header-dock");
  await expect(dock).toBeVisible();
  await expect(dock.locator("#filter-Live")).toBeVisible();

  await dock.locator("#filter-Live").click();
  await expect(page.locator("#projects-grid")).toBeVisible();
});
