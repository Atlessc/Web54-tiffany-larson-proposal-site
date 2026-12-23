import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { projects } from "../src/content";

test("Grid default, preference fallback, artwork and keyboard selection", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const grid = page.getByRole("button", { name: "Grid" });
  const index = page.getByRole("button", { name: "Index" });
  await expect(grid).toHaveAttribute("aria-pressed", "true");
  const links = page.locator(".rows a");
  await expect(links).toHaveCount(6);
  for (const [j, p] of projects.entries()) {
    await expect(links.nth(j)).toHaveAttribute("href", p.path);
    await expect(links.nth(j).locator(".titleText")).toHaveText(p.name);
    const src = await links.nth(j).locator("img").getAttribute("src");
    expect(decodeURIComponent(src!)).toContain(
      p.cover.replace("cover", ["12", "01"][j] || "cover"),
    );
  }
  await index.press("Space");
  await links.nth(4).focus();
  await expect(page.locator(".preview>a")).toHaveAttribute(
    "href",
    projects[4].path,
  );
  await grid.press("Enter");
  await index.press("Enter");
  await expect(page.locator(".preview>a")).toHaveAttribute(
    "href",
    projects[4].path,
  );
  await page.reload();
  await expect(index).toHaveAttribute("aria-pressed", "true");
  await page.evaluate(() => {
    localStorage.view = "bad";
  });
  await page.reload();
  await expect(grid).toHaveAttribute("aria-pressed", "true");
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw Error("blocked");
      },
    }),
  );
  await page.reload();
  await expect(grid).toHaveAttribute("aria-pressed", "true");
  await index.click();
  await expect(index).toHaveAttribute("aria-pressed", "true");
});
test("Index accessibility and responsive controls", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.view = "index";
  });
  await page.goto("/");
  await expect(page.locator(".preview")).toBeVisible();
  for (const width of [320, 390, 699, 700, 701, 820, 1024, 1340, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
  const result = await new AxeBuilder({ page }).include("#work").analyze();
  expect(result.violations.map((v) => v.id)).toEqual([]);
});
test("interrupted FLIP, project return and cleanup", async ({ page }) => {
  await page.goto("/");
  await page.locator("#work").evaluate((e) => e.scrollIntoView());
  await page.evaluate(() => {
    for (const i of [0, 1, 0, 1])
      document.querySelectorAll<HTMLButtonElement>(".modes button")[i].click();
  });
  await expect(page.locator(".transfer")).toHaveCount(0);
  const link = page.locator(".rows a").nth(3);
  await link.scrollIntoViewIfNeeded();
  await link.press("Enter");
  await expect(page).toHaveURL(/home\/logos/);
  await page.getByText("All work", { exact: false }).first().click();
  await expect(link).toBeFocused();
  await expect(link).toBeInViewport();
  await expect(page.locator(".transfer")).toHaveCount(0);
});

test("Grid artwork, stationery and controls retain registration across both themes", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const geometry = () =>
    page
      .locator(
        ".hero,#work,.workHead h2,.modes,.viewRing,.sweeps,.boardArt,.printFace img,.stockPiece,.tapeStrip,.sticker,.caption",
      )
      .evaluateAll((nodes) =>
        nodes.flatMap((node) => {
          const { x, y, width, height } = node.getBoundingClientRect();
          return [x, y, width, height];
        }),
      );
  for (const width of [1340, 820, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const before = await geometry();
    expect(before.length).toBe(42 * 4);
    await page.locator(".themeButton").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    const after = await geometry();
    expect(
      Math.max(...after.map((v, i) => Math.abs(v - before[i]))),
    ).toBeLessThanOrEqual(0.5);
    await page.locator(".themeButton").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  }
});
