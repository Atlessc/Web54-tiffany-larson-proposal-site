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

test("wipe reveals stationary compositions from opposite edges and respects reduced motion", async ({
  page,
}) => {
  await page.goto("/");
  const button = page.locator(".themeButton");
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    for (const target of ["light", "dark"]) {
      await button.click();
      await page.waitForFunction(() =>
        document.getAnimations().some((a) => a.id === "hero-wipe"),
      );
      const info = await page.evaluate(() => {
        const track = document
          .getAnimations()
          .find((a) => a.id === "hero-wipe")!;
        const effect = track.effect as KeyframeEffect;
        const poses = effect.getKeyframes();
        const mid = String(poses[Math.floor(poses.length / 2)].clipPath);
        const position = () =>
          [".photo", ".hero h1"].map(
            (sel) => document.querySelector(sel)!.getBoundingClientRect().x,
          );
        track.pause();
        track.currentTime = 220;
        const before = position();
        track.currentTime = 620;
        const after = position();
        track.finish();
        return {
          before,
          after,
          mid,
          layer: effect.target === document.querySelector("[data-wipe]"),
        };
      });
      expect(info.layer).toBe(true);
      expect(info.before).toEqual(info.after);
      expect(info.mid).toContain("C");
      expect(info.mid.replaceAll(" ", "")).toContain(
        "M" + (target === "light" ? -2 : width + 2),
      );
      await expect(page.locator("html")).not.toHaveAttribute(
        "data-intent",
        /.+/,
      );
      await expect(page.locator("html")).toHaveAttribute("data-theme", target);
    }
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await button.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  expect(
    await page.evaluate(() =>
      document.getAnimations().some((a) => a.id === "hero-wipe"),
    ),
  ).toBe(false);
});

test("a pointer click mid-wipe reverses the same edge", async ({ page }) => {
  await page.goto("/");
  const button = page.locator(".themeButton");
  await button.click();
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .some((a) => a.id === "hero-wipe" && Number(a.currentTime) > 280),
  );
  const box = await button.boundingBox();
  if (!box) throw Error("toggle not found");
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(button).toHaveAccessibleName("Switch to light mode");
  await expect(page.locator("html")).not.toHaveAttribute("data-intent", /.+/);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});
