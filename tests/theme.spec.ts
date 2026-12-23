import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("theme follows navigation and reloads, even on mobile", async ({
  page,
}) => {
  await page.goto("/");
  const toggle = page.locator(".themeButton");
  await expect(toggle).toHaveAccessibleName("Switch to light mode");
  await toggle.click();
  await expect(toggle).toHaveAccessibleName("Switch to dark mode");
  await page.reload();
  await expect(toggle).toHaveAccessibleName("Switch to dark mode");
  await page.locator("#top nav a").nth(1).click();
  await expect(page).toHaveURL(/about/);
  await expect(toggle).toHaveAccessibleName("Switch to dark mode");
  await page.setViewportSize({ width: 375, height: 800 });
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAccessibleName("Switch to light mode");
  await page.reload();
  await expect(toggle).toHaveAccessibleName("Switch to light mode");
});
test("light theme accessibility and reflow", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("tiffany-theme", "light"),
  );
  for (const path of ["/", "/about", "/contact", "/home/meximodo"]) {
    await page.goto(path);
    for (const width of [320, 701, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width + 1);
    }
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(violations.map((v) => v.id + " " + v.nodes[0].html)).toEqual([]);
  }
});
