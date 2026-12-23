import { test, expect, type Page } from "@playwright/test";
import sharp from "sharp";

async function freeze(page: Page, time: number) {
  await page.waitForFunction(() =>
    document.getAnimations().some((a) => a.id === "hero-wipe"),
  );
  return page.evaluate(async (time) => {
    const animation = document
      .getAnimations()
      .find((a) => a.id === "hero-wipe")!;
    animation.pause();
    animation.currentTime = time;
    await new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(r)),
    );
    const css = getComputedStyle(
      document.documentElement,
      "::view-transition-new(root)",
    );
    return [css.opacity, css.mixBlendMode];
  }, time);
}
async function finish(page: Page) {
  await page.evaluate(() =>
    document
      .getAnimations()
      .find((a) => a.id === "hero-wipe")
      ?.finish(),
  );
  await expect(page.locator("html")).not.toHaveAttribute("data-intent", /.+/);
}
const workRects = () =>
  [
    ".hero",
    "#work",
    ".workHead h2",
    ".rows a span",
    ".preview > a img",
    ".themeButton",
  ].map((selector) => {
    const { x, y, width, height } = document
      .querySelector(selector)!
      .getBoundingClientRect();
    return [x, y, width, height];
  });

test("the moving root mask keeps Meximodo and Work registered", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1340, height: 900 });
  await page.addInitScript(() => {
    localStorage.view = "index";
  });
  await page.goto("/");
  await page
    .locator(".preview > a img")
    .evaluate((img: HTMLImageElement) => img.decode());
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      document.getAnimations().map((a) => a.finished.catch(() => {})),
    );
  });
  const rects = await page.evaluate(workRects);
  const preview = async () =>
    sharp(await page.screenshot())
      .extract({ left: 670, top: 540, width: 620, height: 350 })
      .removeAlpha()
      .raw()
      .toBuffer();

  for (const time of [580, 320]) {
    await page.locator(".themeButton").click();
    // Compare the same snapshot pipeline at 0% and at the ring crossing.
    // WebKit rasterizes a captured layer differently from a resting page.
    await freeze(page, 0);
    const original = await preview();
    expect(await freeze(page, time)).toEqual(["1", "normal"]);
    expect(await page.evaluate(workRects)).toEqual(rects);
    const frame = await preview();
    let differences = 0;
    for (let i = 0; i < frame.length; i++)
      if (Math.abs(frame[i] - original[i]) > 4) differences++;
    expect(differences / frame.length).toBeLessThan(0.001);
    await finish(page);
    expect(await page.evaluate(workRects)).toEqual(rects);
  }
});

test("grid, selection and scroll survive a wipe and breakpoint change", async ({
  page,
}) => {
  await page.goto("/");
  const grid = page.getByRole("button", { name: "Grid" });
  await grid.click();
  await page.mouse.move(1, 1);
  await page
    .locator(".rows img")
    .first()
    .evaluate((i: HTMLImageElement) => i.decode());
  await page.evaluate(() => scrollTo({ top: 100, behavior: "instant" }));
  const position = () =>
    page
      .locator(".rows img")
      .first()
      .evaluate((el) => [
        scrollY,
        el.getBoundingClientRect().top,
        el.getBoundingClientRect().width,
      ]);
  await page.waitForFunction(
    () => !document.getAnimations().some((a) => a.id === "work"),
  );
  const before = await position();
  await page
    .locator(".themeButton")
    .evaluate((b: HTMLButtonElement) => b.click());
  await freeze(page, 510);
  expect(await position()).toEqual(before);
  await page.setViewportSize({ width: 699, height: 900 });
  await expect(page.locator("html")).not.toHaveAttribute("data-intent", /.+/);
  await expect(grid).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    699,
  );
});

test("a real pointer can leave through the captured header", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".themeButton").click();
  await freeze(page, 340);
  const about = await page.locator('#top a[href="/about"]').boundingBox();
  if (!about) throw Error("missing About");
  await page.mouse.click(about.x + about.width / 2, about.y + about.height / 2);
  await expect(page).toHaveURL(/about$/);
  await expect(page.locator("html")).not.toHaveAttribute("data-intent", /.+/);
});

test("unsupported browsers switch immediately without a stale overlay", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(document, "startViewTransition", {
      value: undefined,
    }),
  );
  await page.goto("/");
  await page.locator(".themeButton").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("html")).not.toHaveAttribute("data-intent", /.+/);
  await page.locator(".themeButton").press("Space");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});
