import { test, expect, type Page } from "@playwright/test";
import { projects } from "../src/content";
import sharp from "sharp";
import { registration } from "./registration";

const pins = [
  [12, 1, 9],
  [1, 3, 2],
  [0, 0, 0],
  [0, 1, 2],
  [0, 2, 6],
  [0, 1, 3],
];
const initial = [2, 0, 0, 3, 1, 2];
const image = (index: number) => "/" + String(index).padStart(2, "0") + ".webp";
const toggle = (page: Page) =>
  page.locator(".themeButton").evaluate((e: HTMLButtonElement) => e.click());
async function wheel(page: Page, dy: number) {
  const y = () => page.evaluate(() => scrollY);
  const from = await y();
  await page.mouse.wheel(0, dy);
  await expect
    .poll(async () => Math.sign((await y()) - from))
    .toEqual(Math.sign(dy));
  await page.waitForTimeout(400);
  const dest = await y();
  await page.waitForTimeout(140);
  expect(await y()).toEqual(dest);
}

test("All six pinboards, gallery cycles, keyboard and return focus", async ({
  page,
}) => {
  test.slow();
  await page.emulateMedia({ reducedMotion: "reduce" });
  const dialog = page.locator("dialog.lightbox"),
    gallery = page.locator(".art-gallery");
  for (const [j, p] of projects.entries()) {
    await page.goto(p.path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
      p.name,
    );
    await expect(gallery.locator(".shown")).toHaveAttribute(
      "data-image",
      String(initial[j]),
    );
    for (const light of [false, true]) {
      if (
        light !==
        ((await page.locator("html").getAttribute("data-theme")) === "light")
      ) {
        await toggle(page);
        await expect(page.locator("html")).toHaveAttribute(
          "data-theme",
          light ? "light" : "dark",
        );
      }
      for (const [k, n] of pins[j].entries()) {
        const print = page.locator(".piece").nth(k);
        await print.hover();
        await page.mouse.move(1, 1);
        await print.focus();
        const y = await page.evaluate(() => scrollY);
        await print.press("Enter");
        await expect(dialog).toBeVisible();
        await expect(dialog.locator(".shown")).toHaveAttribute(
          "src",
          "/images/projects/" + p.slug + image(n),
        );
        await expect(dialog.locator(".shown")).toHaveAttribute(
          "alt",
          p.name + " — " + p.labels[n],
        );
        if (k === 0) await page.keyboard.press("Escape");
        else
          await dialog
            .locator("button")
            .nth(k - 1)
            .click();
        await expect(dialog).not.toBeVisible();
        await expect(print).toBeFocused();
        expect(await page.evaluate(() => scrollY)).toBeCloseTo(y, 0);
      }
    }
    const count = p.labels.length;
    if (count === 1) {
      await expect(gallery.locator(".filmstrip,.art-controls")).toHaveCount(0);
      await gallery.locator(".art-expand").click();
      await dialog.getByText("Fit width").click();
      const stage = dialog.locator(".art-focus");
      expect(await stage.evaluate((e) => e.scrollHeight > e.clientHeight)).toBe(
        true,
      );
      await stage.hover();
      await page.mouse.wheel(0, 460);
      await expect
        .poll(() => stage.evaluate((e) => e.scrollTop))
        .toBeGreaterThan(0);
      await dialog.getByLabel("Zoom in").click();
      await dialog.getByText("Reset").click();
      await expect(stage).not.toHaveClass(/zoomed/);
      await page.keyboard.press("Escape");
      continue;
    }
    let i = initial[j];
    for (const dir of [1, -1])
      for (let c = 0; c < count; c++) {
        await gallery
          .getByLabel(dir === 1 ? "Next artwork" : "Previous artwork")
          .click();
        i = (i + dir + count) % count;
        await expect(gallery.locator(".shown")).toHaveAttribute(
          "data-image",
          String(i),
        );
        await expect(
          gallery.locator(".filmstrip [aria-pressed=true]"),
        ).toHaveAttribute("data-thumb", String(i));
        await expect(gallery.locator(".art-controls")).toContainText(
          String(i + 1).padStart(2, "0") +
            " / " +
            String(count).padStart(2, "0"),
        );
        await expect(gallery.locator(".shown")).toHaveAttribute(
          "alt",
          p.name + " — " + p.labels[i],
        );
      }
    await gallery.locator(".filmstrip button").last().click();
    await expect(gallery.locator(".shown")).toHaveAttribute(
      "data-image",
      String((i + 2) % count),
    );
    await gallery.locator(".art-expand").click();
    await page.keyboard.press("ArrowLeft");
    await expect(dialog.locator(".shown")).toHaveAttribute(
      "data-image",
      String((i + 1) % count),
    );
    await page.keyboard.press("Escape");
    await expect(gallery.locator(".shown")).toHaveAttribute(
      "data-image",
      String((i + 1) % count),
    );
    await expect(gallery.locator(".art-expand")).toBeFocused();
  }
});
test("Notes, viewer interruptions, route wrap, history and native scroll", async ({
  page,
}) => {
  await page.goto(projects[0].path);
  await page.waitForTimeout(970);
  await page.mouse.move(360, 305);
  await wheel(page, 420);
  await page.locator(".pin-0 button").click();
  const dialog = page.locator(".lightbox");
  await expect(dialog).toBeVisible();
  await page.setViewportSize({ width: 844, height: 390 });
  await dialog.getByLabel("Next artwork").click();
  await expect(dialog.locator(".shown")).toHaveAttribute("data-image", "0");
  await dialog.getByLabel("Close gallery").click();
  await page.setViewportSize({ width: 1280, height: 1194 });
  await expect(dialog).not.toBeVisible();
  await expect(page.locator(".art-feature .shown")).toHaveAttribute(
    "data-image",
    "0",
  );
  await page.mouse.move(250, 265);
  await wheel(page, 200);
  const notes = page.getByRole("button", { name: "Project notes" });
  await notes.click();
  await notes.click();
  await notes.click();
  await expect(notes).toHaveAttribute("aria-expanded", "true");
  await toggle(page);
  await expect(page.locator("[data-wipe]")).toHaveCount(0);
  await expect(page.locator("#story")).toContainText(projects[0].story);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(notes).toHaveAttribute("aria-expanded", "true");
  await notes.click();
  await page.keyboard.press("End");
  await page.waitForTimeout(900);
  await wheel(page, -320);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const dir of [1, -1])
    for (let j = 1; j <= 6; j++) {
      const p = projects[(6 + dir * j) % 6];
      await page
        .locator(".adjacent a")
        .nth(dir === 1 ? 1 : 0)
        .click();
      await expect(page).toHaveURL(new RegExp(p.path + "$"));
      await expect(page).toHaveTitle(p.title);
      await expect(
        page.getByRole("heading", { level: 1 }),
      ).toHaveAccessibleName(p.name);
    }
  await page.goBack();
  await expect(page).toHaveTitle(projects[1].title);
  await page.goForward();
  await expect(page).toHaveTitle(projects[0].title);
});

test("Gallery keeps the decoded print until the latest selection loads, including retry", async ({
  page,
}) => {
  let fail = true;
  await page.route("**/meximodo/03.webp*", async (r) => {
    if (fail) return r.abort();
    await new Promise((resolve) => setTimeout(resolve, 450));
    await r.continue();
  });
  await page.goto("/home/meximodo");
  const main = page.locator(".art-feature .shown"),
    next = page.getByRole("button", { name: "Next artwork" });
  await next.click();
  await expect(page.locator(".art-stack").getByRole("alert")).toBeVisible();
  await expect(main).toHaveAttribute("data-image", "2");
  fail = false;
  await page.getByText("Retry").click();
  await expect(main).toHaveAttribute("data-image", "3");
  for (const key of [
    "ArrowRight",
    "ArrowRight",
    "ArrowLeft",
    "ArrowRight",
    "ArrowRight",
  ])
    await next.press(key);
  await expect(main).toHaveAttribute("data-image", "6");
  await page.waitForTimeout(450);
  await expect(main).toHaveAttribute("data-image", "6");
  await page.getByLabel("Previous artwork").click();
  await page.setViewportSize({ width: 1280, height: 1250 });
  await toggle(page);
  await expect(main).toHaveAttribute("data-image", "5");
  await expect(page.locator("[data-wipe]")).toHaveCount(0);
});
test("Composited project wave preserves the title, prints, selected gallery and filmstrip", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 1194 });
  await page.addInitScript(() => {
    const original = Element.prototype.attachShadow;
    Element.prototype.attachShadow = function (opts) {
      const tree = original.call(this, opts);
      if (this.hasAttribute("data-wipe"))
        Object.assign(window, { sample: tree });
      return tree;
    };
  });
  await page.goto("/home/meximodo");
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((i) => {
        i.loading = "eager";
        return i.decode();
      }),
    );
  });
  await page.waitForTimeout(1000);
  const shot = () => page.screenshot();
  for (const gallery of [false, true]) {
    if (gallery) {
      await page.locator(".filmstrip button").last().click();
      await expect(page.locator(".art-feature .shown")).toHaveAttribute(
        "data-image",
        "4",
      );
      await page.mouse.move(1, 1);
      await page.keyboard.press("End");
      await page.waitForTimeout(1000);
    }
    const dark = await shot();
    let light: Buffer;
    for (const theme of ["light", "dark"]) {
      await toggle(page);
      await page.waitForFunction(() =>
        document.getAnimations().some((a) => a.id === "hero-wipe"),
      );
      const seek = async (t: number) => {
        await page.evaluate(async (t) => {
          const a = document.getAnimations().find((a) => a.id === "hero-wipe")!;
          a.pause();
          a.currentTime = t;
          await new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(r)),
          );
        }, t);
        return shot();
      };
      const mid = await seek(450);
      const end = await seek(900);
      if (theme === "light") light = end;
      const good = await registration(light!, dark, mid);
      console.log({ gallery, theme, good });
      expect(good.valid).toBe(true);
      if (theme === "light") {
        await seek(900);
        const region = page
          .locator(gallery ? ".filmstrip img" : ".pin-0 img")
          .first();
        const r = (await region.boundingBox())!;
        const crop = async (buf: Buffer) =>
          sharp(buf)
            .extract({
              left: Math.round(r.x + r.width * 0.32),
              top: Math.round(r.y + r.height * 0.34),
              width: Math.round(r.width * 0.36),
              height: Math.round(r.height * 0.21),
            })
            .raw()
            .toBuffer();
        const base = await crop(dark);
        const changed = async () => {
          const raw = await crop(await shot());
          return (
            raw.reduce((v, x, i) => v + Number(Math.abs(x - base[i]) > 16), 0) /
            base.length
          );
        };
        const hide = (fault: boolean) =>
          page.evaluate(
            ({ gallery, fault }) => {
              const tree = (window as typeof window & { sample: ShadowRoot })
                .sample;
              tree.querySelector<HTMLElement>(
                gallery ? ".filmstrip img" : ".pin-0 img",
              )!.style.visibility = fault ? "hidden" : "";
            },
            { gallery, fault },
          );
        expect(await changed()).toBeLessThan(0.01);
        await hide(true);
        expect(await changed()).toBeGreaterThan(0.1);
        await hide(false);
        expect(await changed()).toBeLessThan(0.01);
        const host = page.locator("[data-wipe]");
        await host.evaluate((el) => (el.style.transform = "scaleY(.86)"));
        expect((await registration(light!, dark, await seek(450))).valid).toBe(
          false,
        );
        await host.evaluate((el) => (el.style.transform = "none"));
      }
      await page.evaluate(() =>
        document
          .getAnimations()
          .find((a) => a.id === "hero-wipe")!
          .finish(),
      );
      await expect(page.locator("[data-wipe]")).toHaveCount(0);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    }
  }
});

test("Cold pinboard becomes readable even if the application bundle stalls", async ({
  page,
}) => {
  await page.route("**/*.js*", (r) => r.abort());
  await page.goto("/home/meximodo");
  await expect(page.locator(".pinwall")).toHaveCSS("opacity", "1");
  for (const img of await page.locator(".piece img").all()) {
    await expect
      .poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBeGreaterThan(0);
  }
  await expect(page.locator(".projectHead a")).toHaveAttribute(
    "href",
    "/#work",
  );
});

test("Share confirmation leaves the action available on narrow screens", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { value: undefined });
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (url: string) => {
          document.body.dataset.copied = url;
        },
      },
    });
  });
  await page.goto("/home/meximodo");
  const button = page.getByRole("button", { name: "Share project" });
  await button.click();
  await expect(page.locator(".folio-notes [role=status]")).toHaveText(
    "Link copied",
  );
  await expect(page.locator("body")).toHaveAttribute("data-copied", page.url());
  await button.click({ timeout: 1300 });
  await expect(page.locator(".folio-notes [role=status]")).toHaveText("");
});
