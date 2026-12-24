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
    const css = getComputedStyle(document.querySelector("[data-wipe]")!);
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
    // Compare the actual surface at zero and during the crossing.
    await freeze(page, 0);
    const original = await preview();
    expect(await freeze(page, time)).toEqual(["1", "normal"]);
    expect(await page.evaluate(workRects)).toEqual(rects);
    const frame = await preview();
    // Exclude only the antialiased edge. Firefox rounds alpha differently
    // on the path itself even when the two full crops match byte for byte.
    const edge = await page.evaluate(() => {
      const css = getComputedStyle(
        document.querySelector("[data-wipe]")!,
      ).clipPath;
      const path = new Path2D(css.slice(6, -2));
      const ctx = document.createElement("canvas").getContext("2d")!;
      return Array.from({ length: 350 }, (_, y) => {
        let low = 0,
          high = 1340;
        const left = ctx.isPointInPath(path, 1, 540 + y + 0.5);
        while (high - low > 1) {
          const x = Math.floor((low + high) / 2);
          if (ctx.isPointInPath(path, x, 540 + y + 0.5) === left) low = x;
          else high = x;
        }
        return low - 670;
      });
    });
    let differences = 0,
      checked = 0;
    for (let i = 0; i < frame.length; i++) {
      const pixel = Math.floor(i / 3);
      if (Math.abs((pixel % 620) - edge[Math.floor(pixel / 620)]) <= 1)
        continue;
      checked++;
      if (Math.abs(frame[i] - original[i]) > 4) differences++;
    }
    expect(differences / checked).toBeLessThan(0.001);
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
    Object.defineProperty(CSS, "supports", {
      value: () => false,
    }),
  );
  await page.goto("/");
  await page.locator(".themeButton").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("html")).not.toHaveAttribute("data-intent", /.+/);
  await page.locator(".themeButton").press("Space");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});
