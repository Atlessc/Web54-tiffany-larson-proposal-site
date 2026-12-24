import { test, expect, type Page } from "@playwright/test";
import sharp from "sharp";

// Test-only access to this one closed tree for controlled failures.
async function instrument(page: Page) {
  await page.addInitScript(() => {
    const attach = Element.prototype.attachShadow;
    Element.prototype.attachShadow = function (options) {
      const root = attach.call(this, options);
      if (this.hasAttribute("data-wipe"))
        Object.assign(window, { surface: root });
      return root;
    };
  });
}
const grid = ".gridMode .printFace img",
  index = ".previewFrame img,.samples img";
const click = (page: Page) =>
  page.locator(".themeButton").evaluate((e: HTMLButtonElement) => e.click());
async function seek(page: Page, time: number) {
  await page.evaluate(async (t) => {
    const a = document.getAnimations().find((a) => a.id === "hero-wipe")!;
    a.pause();
    a.currentTime = t;
    await new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(r)),
    );
  }, time);
}

async function checkArt(page: Page, selector: string, control = false) {
  const regions = await page.locator(selector).evaluateAll((els) =>
    els.flatMap((e) => {
      const { left, top, width, height } = e.getBoundingClientRect();
      // Interior of each rotated print, excluding the tape and paper edge.
      const inset = e.closest(".printFace") ? 0.17 : 0.035;
      const x = Math.ceil(left + width * inset),
        y = Math.max(0, Math.ceil(top + height * inset));
      const bottom = Math.min(
        innerHeight,
        Math.floor(top + height * (1 - inset)),
      );
      return bottom - y > 30
        ? [
            {
              left: x,
              top: y,
              width: Math.floor(width * (1 - 2 * inset)),
              height: bottom - y,
            },
          ]
        : [];
    }),
  );
  expect(regions.length).toBeGreaterThanOrEqual(selector === grid ? 3 : 4);
  const crops = async () => {
    const shot = await page.screenshot();
    return Promise.all(
      regions.map((region) =>
        sharp(shot).extract(region).removeAlpha().raw().toBuffer(),
      ),
    );
  };
  const reference = await crops();
  const compare = async () => {
    const frames = await crops();
    return frames.map((frame, i) => {
      let changed = 0;
      for (let j = 0; j < frame.length; j++)
        if (Math.abs(frame[j] - reference[i][j]) > 14) changed++;
      return changed / frame.length;
    });
  };
  await click(page);
  await page.waitForFunction(
    () => document.getAnimations().some((a) => a.id === "hero-wipe"),
    undefined,
    { timeout: 3500 },
  );
  for (const time of [225, 450, 675, 900]) {
    await seek(page, time);
    const diff = await compare();
    expect(
      Math.max(...diff),
      JSON.stringify({ time, selector, diff }),
    ).toBeLessThan(0.01);
  }
  if (control) {
    const fault = async (kind: string) =>
      page.evaluate(
        ({ selector, kind }) => {
          const root = (window as typeof window & { surface: ShadowRoot })
            .surface;
          const image = root.querySelectorAll<HTMLElement>(selector)[1];
          image.style.opacity = kind === "missing" ? "0" : "";
          image.style.translate = kind === "shift" ? "4px" : "";
        },
        { selector, kind },
      );
    for (const kind of ["missing", "shift"]) {
      await fault(kind);
      expect((await compare())[1]).toBeGreaterThan(0.01);
    }
    await fault("restore");
    expect(Math.max(...(await compare()))).toBeLessThan(0.01);
  }
  await page.evaluate(() =>
    document
      .getAnimations()
      .find((a) => a.id === "hero-wipe")!
      .finish(),
  );
  await expect(page.locator("[data-wipe]")).toHaveCount(0);
}

test("prints and individual Stonecrop thumbnails survive resize, layout changes and both directions", async ({
  page,
}) => {
  await instrument(page);
  await page.setViewportSize({ width: 1280, height: 1250 });
  await page.goto("/");
  await page.waitForTimeout(1800);
  await checkArt(page, grid, true);
  await checkArt(page, grid);
  await page.getByLabel("Index", { exact: true }).click();
  await page.waitForTimeout(950);
  await page.getByLabel("Next preview").click();
  await page.mouse.move(1, 1);
  await page.waitForTimeout(850);
  await expect(
    page.locator('.previewFrame[data-request="stonecrop"]'),
  ).toHaveAttribute("data-status", "ready");
  await checkArt(page, index, true);
  await checkArt(page, index);
  await page.setViewportSize({ width: 1280, height: 1194 });
  await page.waitForTimeout(250);
  await checkArt(page, index);
  await checkArt(page, index);
  await page.getByLabel("Grid", { exact: true }).click();
  await page.mouse.move(1, 1);
  await page.waitForTimeout(1200);
  await checkArt(page, grid);
  await checkArt(page, grid);
  await page.mouse.wheel(0, 1600);
  await page.waitForTimeout(550);
  await checkArt(page, grid);
  await checkArt(page, grid);
});

test("preparation stays hidden and stale decodes cannot reclaim the theme", async ({
  page,
}) => {
  await page.goto("/");
  await page.waitForTimeout(1700);
  await page.evaluate(() => {
    const decode = HTMLImageElement.prototype.decode;
    HTMLImageElement.prototype.decode = function () {
      if (!this.isConnected)
        return new Promise<void>((r) => setTimeout(r, 600));
      return decode.call(this);
    };
  });
  await click(page);
  await expect(page.locator("[data-wipe]")).toHaveCSS("visibility", "hidden");
  await click(page);
  await expect(page.locator("[data-wipe]")).toHaveCount(0);
  await click(page);
  await page.setViewportSize({ width: 1280, height: 1194 });
  await page.waitForTimeout(700);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await click(page);
  await page.mouse.wheel(0, 200);
  await page.waitForTimeout(750);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("[data-wipe]")).toHaveCount(0);
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
});
