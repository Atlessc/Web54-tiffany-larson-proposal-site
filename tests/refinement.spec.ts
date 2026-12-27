import { test, expect, type Page } from "@playwright/test";
import sharp from "sharp";
import { projects } from "../src/content";

async function index(page: Page) {
  await page.addInitScript(() => {
    localStorage.view = "index";
  });
  await page.goto("/");
  await page.locator(".indexMode").waitFor();
}
async function verify(page: Page, n: number) {
  const project = projects[n],
    frame = page.locator(".previewFrame");
  await expect(frame).toHaveAttribute("data-request", project.slug);
  await expect(frame).toHaveAttribute("data-status", "ready");
  await expect(frame.locator("img")).toHaveCount(1);
  const state = await frame
    .locator("img")
    .evaluate(async (image: HTMLImageElement) => {
      await image.decode();
      return [
        image.complete,
        image.naturalWidth > 0,
        decodeURIComponent(image.currentSrc),
        getComputedStyle(image.parentElement!).clipPath,
      ];
    });
  expect(state).toEqual([
    true,
    true,
    expect.stringContaining(project.cover),
    "none",
  ]);
  await expect(page.locator(".rows .active")).toHaveAttribute(
    "href",
    project.path,
  );
  await expect(page.locator(".legend")).toContainText(project.category);
  await expect(page.locator(".legend")).toContainText(project.name);
  for (const link of [".preview>a", ".legend a"])
    await expect(page.locator(link)).toHaveAttribute("href", project.path);
  const samples = await page
    .locator(".samples img")
    .evaluateAll((images) =>
      images.map((el) => decodeURIComponent(el.getAttribute("src")!)),
    );
  expect(
    samples.every((src) => src.includes("/" + project.slug + "/")),
  ).toBeTruthy();
}
test("decoded Index cover follows arrows, hover, focus and wrap in both directions", async ({
  page,
}) => {
  await index(page);
  await verify(page, 0);
  for (const sign of [1, -1])
    for (let j = 1; j <= 6; j++) {
      await page
        .getByLabel(sign === 1 ? "Next preview" : "Previous preview")
        .click();
      await verify(page, (6 + j * sign) % 6);
    }
  for (let n = 0; n < 6; n++) {
    await page.locator(".rows a").nth(n).hover();
    await verify(page, n);
  }
  await page.mouse.move(1, 1);
  for (const n of [5, 3, 1, 4, 0, 1, 0, 1, 0])
    await page.locator(".rows a").nth(n).focus();
  await verify(page, 0);
});
test("delayed, superseded, failed and cancelled preview requests recover", async ({
  page,
}) => {
  let held = 0;
  await page.route("**/_next/image**", async (route) => {
    const url = decodeURIComponent(route.request().url());
    if (url.includes("stonecrop/cover")) {
      held++;
      await new Promise((resolve) => setTimeout(resolve, 900));
    }
    if (url.includes("logos/cover")) return route.abort();
    await route.continue();
  });
  await index(page);
  await verify(page, 0);
  const select = (n: number) => page.locator(".rows a").nth(n).focus();
  await select(1);
  await expect.poll(() => held).toBeGreaterThan(0);
  await select(2);
  await verify(page, 2);
  await page.waitForTimeout(950);
  await verify(page, 2);
  await select(3);
  await expect(page.locator(".unavailable")).toBeVisible();
  await select(4);
  await verify(page, 4);
  await select(1);
  await page
    .locator(".themeButton")
    .evaluate((e: HTMLButtonElement) => e.click());
  await verify(page, 1);
  await expect(page.locator("html")).not.toHaveAttribute("data-intent", /.+/);
  await select(0);
  await select(1);
  await page.getByLabel("Grid", { exact: true }).click();
  await expect(page.locator(".previewFrame")).toHaveCount(0);
  await expect(page.locator(".transfer,.departure")).toHaveCount(0);
});
test("interrupted layouts keep identities grouped, preserve scroll limits and settle", async ({
  page,
}) => {
  await page.goto("/");
  for (const theme of ["dark", "light"]) {
    if (theme === "light") {
      await page
        .locator(".themeButton")
        .evaluate((e: HTMLButtonElement) => e.click());
      await expect(page.locator("html")).not.toHaveAttribute(
        "data-intent",
        /.+/,
      );
    }
    for (const fraction of [0.1, 0.25, 0.5, 0.75, 0.9]) {
      await page.evaluate((y) => scrollTo(0, y), Math.round(fraction * 1250));
      await page
        .getByLabel("Index", { exact: true })
        .evaluate((e: HTMLButtonElement) => e.click());
      await page.waitForTimeout(fraction * 850);
      await page
        .getByLabel("Grid", { exact: true })
        .evaluate((e: HTMLButtonElement) => e.click());
      await expect(page.locator(".transfer,.departure")).toHaveCount(0);
      await expect(page.locator(".gridMode .rows a")).toHaveCount(6);
    }
  }
  await page.waitForTimeout(950);
  expect(
    await page.evaluate(
      () => document.getAnimations().filter((a) => a.id === "work").length,
    ),
  ).toBe(0);
});
test("all project paths restore Grid and Index with All work and Back", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const view of ["Grid", "Index"]) {
    if (view === "Index") await page.locator(".themeButton").click();
    await page.getByLabel(view, { exact: true }).click();
    for (const back of [true, false])
      for (const [n, p] of projects.entries()) {
        const link = page.locator(".rows a").nth(n);
        await link.scrollIntoViewIfNeeded();
        await link.focus();
        if (view === "Index") await verify(page, n);
        const y = await page.evaluate(() => scrollY);
        await link.press("Enter");
        await expect(page).toHaveURL(new RegExp(p.path + "$"));
        if (back) await page.goBack();
        else await page.locator(".projectHead a").first().click();
        await expect(link).toBeFocused();
        await expect(page.getByLabel(view, { exact: true })).toHaveAttribute(
          "aria-pressed",
          "true",
        );
        expect(
          await page.evaluate(
            () => document.documentElement.dataset.theme || "dark",
          ),
        ).toBe(view === "Grid" ? "dark" : "light");
        await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(y, 0);
        if (view === "Index") await verify(page, n);
      }
  }
});

test.describe("Composited viewport", () => {
  test("a viewport capture during the wipe retains pixels from both resting renders", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 1194 });
    await page.goto("/");
    await page.mouse.move(1, 1);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        Array.from(document.images)
          .filter((i) => i.offsetWidth)
          .map((i) => {
            i.loading = "eager";
            return i.decode();
          }),
      );
      await Promise.all(
        document.getAnimations().map((a) => a.finished.catch(() => undefined)),
      );
    });
    const pixels = async () =>
      sharp(await page.screenshot())
        .removeAlpha()
        .raw()
        .toBuffer();
    for (const y of [0, 550]) {
      await page.evaluate(
        (top) => window.scrollTo({ top, behavior: "instant" }),
        y,
      );
      for (const target of ["light", "dark"]) {
        const before = await pixels();
        await page
          .locator(".themeButton")
          .evaluate((b: HTMLButtonElement) => b.click());
        await page.waitForFunction(() =>
          document.getAnimations().some((a) => a.id === "hero-wipe"),
        );
        await page.evaluate(async () => {
          const a = document.getAnimations().find((a) => a.id === "hero-wipe")!;
          a.pause();
          a.currentTime = 450;
          await new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(r)),
          );
        });
        const during = await pixels();
        await page.evaluate(() =>
          document
            .getAnimations()
            .find((a) => a.id === "hero-wipe")!
            .finish(),
        );
        await expect(page.locator("html")).not.toHaveAttribute(
          "data-intent",
          /.+/,
        );
        await expect(page.locator("html")).toHaveAttribute(
          "data-theme",
          target,
        );
        const after = await pixels();
        let wrong = 0,
          old = 0,
          fresh = 0;
        for (let j = 0; j < during.length; j += 3) {
          const delta = (buf: Buffer) =>
            Math.max(
              Math.abs(during[j] - buf[j]),
              Math.abs(during[j + 1] - buf[j + 1]),
              Math.abs(during[j + 2] - buf[j + 2]),
            );
          const a = delta(before),
            b = delta(after);
          if (Math.min(a, b) > 12) wrong++;
          if (a < 5 && b > 25) old++;
          if (b < 5 && a > 25) fresh++;
        }
        // A normal edge has a narrow antialiasing band. A stretched page
        // mismatches the resting images throughout the portrait and prints.
        expect((wrong * 3) / during.length).toBeLessThan(0.01);
        expect(Math.min(old, fresh)).toBeGreaterThan(50000);
        expect(await page.evaluate(() => scrollY)).toBe(y);
      }
    }
  });
});

test("returning to the visible cover never hides it for another decode", async ({
  page,
}) => {
  await index(page);
  await verify(page, 0);
  const frame = page.locator(".previewFrame");
  await frame.locator("img").evaluate((img: HTMLImageElement) => {
    img.decode = () => new Promise<void>(() => {});
  });
  await page.route("**/_next/image**", (route) =>
    decodeURIComponent(route.request().url()).includes("stonecrop/cover")
      ? new Promise<void>(() => {})
      : route.continue(),
  );
  const rows = page.locator(".rows a");
  await rows.nth(1).focus();
  await expect(frame).toHaveAttribute("data-status", "loading");
  await rows.first().focus();
  await expect(frame).toHaveAttribute("data-status", "ready", {
    timeout: 1500,
  });
  await expect(frame.locator("[data-cover]")).toHaveCSS("clip-path", "none");
});
