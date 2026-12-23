import { test, expect } from "@playwright/test";

test("poster mounts once and survives interrupted swaps, resize and history", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" || /hydration failed/i.test(m.text()))
      errors.push(m.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await page.goto("/");
  const theme = page.locator(".themeButton");
  const poster = page.locator(".hero");
  const idle = () =>
    expect
      .poll(() =>
        page.evaluate(
          () =>
            document.getAnimations().filter((a) => a.id.startsWith("hero-"))
              .length,
        ),
      )
      .toBe(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
    "Tiffany Larson",
  );
  await expect(page.locator(".signature")).toBeVisible();
  await expect(page.locator(".photo img")).toBeVisible();
  await expect(theme).toHaveCount(1);
  await expect(theme).toHaveAccessibleName("Switch to light mode");
  for (let i = 0; i < 5; i++) {
    await theme.evaluate((node: HTMLButtonElement) => node.click());
    await page.waitForTimeout(75);
  }
  await expect(theme).toHaveAccessibleName("Switch to dark mode");
  await page.setViewportSize({ width: 390, height: 844 });
  await idle();
  await theme.click();
  await page.getByLabel("Open menu").click();
  await page.keyboard.press("Escape");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await idle();
  await expect(poster.locator(".printRun")).not.toHaveAttribute("mask", /.+/);
  await page.setViewportSize({ width: 1340, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await theme.click();
  await page.locator("#top nav a").nth(1).click();
  await expect(page).toHaveURL(/about$/);
  await page.goBack();
  await expect(poster).toBeVisible();
  await idle();
  await expect(theme).toHaveAccessibleName("Switch to dark mode");
  await page.goForward();
  await expect(page).toHaveURL(/about$/);
  await page.locator("#top .identity").click();
  await expect(poster).toBeVisible();
  await page.locator("#top nav a").first().click();
  await expect(page).toHaveURL(/#work$/);
  await expect(page.locator("#work")).toBeInViewport();
  await expect(page.locator(".hero")).toHaveCount(1);
  expect(errors).toEqual([]);
});
test("poster controls stay exposed across artboards", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const width of [
    320, 360, 375, 390, 393, 412, 430, 568, 667, 699, 700, 701, 702, 720, 744,
    768, 800, 820, 834, 912, 1024, 1050, 1100, 1180, 1280, 1340, 1440, 1512,
    1536, 1728, 1920, 2560,
  ]) {
    await page.setViewportSize({
      width,
      height: width === 568 ? 320 : width === 667 ? 375 : 900,
    });
    for (let i = 0; i < 2; i++) {
      const result = await page.evaluate(() => {
        const controls = [
          ...document.querySelectorAll("#top a,#top button"),
        ].filter((el) => el.getBoundingClientRect().width > 0);
        const blocked = controls.filter((el) => {
          const { x, y, width, height } = el.getBoundingClientRect();
          return (
            !el.contains(
              document.elementFromPoint(x + width / 2, y + height / 2),
            ) ||
            height < 43.9 ||
            width < 43.9
          );
        });
        return [
          document.documentElement.scrollWidth,
          controls.length,
          blocked.map((x) => x.outerHTML.slice(0, 70)),
        ];
      });
      expect(result, "viewport " + width).toEqual([
        width,
        width > 700 ? 5 : 3,
        [],
      ]);
      await page
        .locator(".themeButton")
        .evaluate((node: HTMLButtonElement) => node.click());
    }
  }
});

test("the static dark poster and destination links work without scripts", async ({
  browser,
  baseURL,
}) => {
  const p = await browser.newPage({ javaScriptEnabled: false, baseURL });
  try {
    await p.goto("/");
    await expect(p.locator(".signature")).toBeVisible();
    await expect(p.locator(".photo img")).toBeVisible();
    await expect(p.locator("h1")).toHaveAccessibleName("Tiffany Larson");
    await p.locator("#top nav a").nth(1).click();
    await expect(p).toHaveURL(/about$/);
  } finally {
    await p.close();
  }
});
test("a newer header action supersedes an exit while the artwork is still moving", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("#top nav a").nth(1).click();
  await page
    .locator(".themeButton")
    .evaluate((node: HTMLButtonElement) => node.click());
  await expect(page.locator(".themeButton")).toHaveAccessibleName(
    "Switch to dark mode",
  );
  await page.waitForTimeout(500);
  await expect(page).toHaveURL(/\/$/);
  await page.mouse.wheel(0, 200);
  await page.setViewportSize({ width: 700, height: 900 });
  await expect(page.locator(".hero .photo")).toBeVisible();
  await expect(page.locator(".printRun")).not.toHaveAttribute("mask", /.+/);
});
