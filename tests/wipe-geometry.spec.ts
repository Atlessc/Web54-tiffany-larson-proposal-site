import { test, expect } from "@playwright/test";
import { registration } from "./registration";
for (const view of ["grid", "index"]) {
  test(
    "rendered wipe geometry and compression controls " + view,
    async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 1194 });
      await page.addInitScript((v) => {
        localStorage.view = v;
        Object.defineProperty(document, "startViewTransition", {
          value: undefined,
        });
      }, view);
      await page.goto("/");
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
      });
      await page.waitForTimeout(1500);
      const shot = () => page.screenshot();
      const dark = await shot();
      let light = dark;
      for (const target of ["light", "dark"]) {
        await page
          .locator(".themeButton")
          .evaluate((b: HTMLButtonElement) => b.click());
        await page.waitForFunction(() =>
          document.getAnimations().some((a) => a.id === "hero-wipe"),
        );
        await page.evaluate(() => {
          const a = document.getAnimations().find((a) => a.id === "hero-wipe")!;
          a.pause();
          a.currentTime = 450;
        });
        const layer = page.locator("[data-wipe]");
        await expect(layer).toHaveAttribute("inert", "");
        await expect(layer).toHaveAttribute("aria-hidden", "true");
        const controls: Buffer[] = [];
        for (const scale of [0.636, 0.869, 0.95, 1]) {
          await layer.evaluate((el, n) => {
            el.style.transformOrigin = "top";
            el.style.transform = n === 1 ? "none" : "scaleY(" + n + ")";
          }, scale);
          await page.evaluate(
            () =>
              new Promise((r) =>
                requestAnimationFrame(() => requestAnimationFrame(r)),
              ),
          );
          controls.push(await shot());
        }
        await page.evaluate(() =>
          document
            .getAnimations()
            .find((a) => a.id === "hero-wipe")!
            .finish(),
        );
        await expect(layer).toHaveCount(0);
        await expect(page.locator("html")).toHaveAttribute(
          "data-theme",
          target,
        );
        if (target === "light") light = await shot();
        for (const [i, frame] of controls.entries()) {
          const result = await registration(light, dark, frame);
          console.log(
            view,
            target,
            [0.636, 0.869, 0.95, 1][i],
            JSON.stringify(result),
          );
          expect(result.valid).toBe(i === 3);
        }
      }
    },
  );
}
