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

test("portrait and signature swap smoothly and respect reduced motion", async ({
  page,
}) => {
  await page.addInitScript(() => sessionStorage.setItem("seenSignature", "1"));
  await page.goto("/");
  const button = page.locator(".themeButton");
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    const positions = () =>
      page.evaluate(
        (axis) =>
          [".photo", ".hero h1"].map(
            (sel) => document.querySelector(sel)!.getBoundingClientRect()[axis],
          ),
        width > 700 ? ("x" as const) : ("y" as const),
      );
    const start = await positions();
    await button.click();
    const count = await page.evaluate(() => {
      const animations = document
        .getAnimations()
        .filter((a) => a.id === "hero-swap");
      animations.forEach((a) => {
        a.pause();
        a.currentTime = 300;
      });
      return animations.length;
    });
    expect(count).toBeGreaterThanOrEqual(2);
    const mid = await positions();
    await page.evaluate(() =>
      document
        .getAnimations()
        .filter((a) => a.id === "hero-swap")
        .forEach((a) => a.finish()),
    );
    const end = await positions();
    expect(mid[0]).toBeGreaterThan(start[0]);
    expect(mid[0]).toBeLessThan(end[0]);
    expect(mid[1]).toBeLessThan(start[1]);
    expect(mid[1]).toBeGreaterThan(end[1]);
    await button.click();
    await expect.poll(positions).toEqual(start);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await button.click();
  expect(
    await page.evaluate(() =>
      document.getAnimations().some((a) => a.id === "hero-swap"),
    ),
  ).toBe(false);
});
