import { expect, test } from "@playwright/test";

test("interpolates About masks during concept changes", async ({ page }) => {
  test.skip(process.env.ABOUT_REVIEW !== "true", "Requires a review build");
  await page.goto("/about");
  const tabs = page.getByRole("tab");
  await tabs.first().click();
  await expect(page.locator(".polaroid")).toBeVisible();
  await page.evaluate(() => {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (frames, options) {
      const animation = animate.call(this, frames, options);
      if (
        animation.id === "about-enter" &&
        this.matches(".pen-name,.editor-photo img,.silhouette")
      ) {
        animation.pause();
        animation.currentTime = 100;
      }
      return animation;
    };
  });
  for (const [i, selectors] of [
    [1, [".pen-name", ".editor-photo img"]],
    [2, [".silhouette"]],
  ] as const) {
    await tabs.nth(i).click();
    for (const selector of selectors) {
      await expect
        .poll(() =>
          page.locator(selector).evaluate((el) => {
            const clip = getComputedStyle(el).clipPath;
            const percent = Number(clip.match(/([\d.]+)%/)?.[1]);
            return percent > 0 && percent < 70;
          }),
        )
        .toBe(true);
    }
  }
});
