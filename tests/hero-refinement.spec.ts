import { test, expect } from "@playwright/test";

for (const storage of ["light", "dark", "blocked"]) {
  test(
    "first visible poster before hydration with storage " + storage,
    async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => {
        if (["warning", "error"].includes(m.type())) errors.push(m.text());
      });
      await page.addInitScript((value) => {
        if (value === "blocked")
          Object.defineProperty(window, "localStorage", {
            get() {
              throw new DOMException("blocked", "SecurityError");
            },
          });
        else localStorage.setItem("tiffany-theme", value);
      }, storage);
      let release!: () => void;
      const gate = new Promise<void>((resolve) => {
        release = resolve;
      });
      await page.route("**/*.js*", async (route) => {
        await gate;
        await route.continue();
      });
      await page.goto("/", { waitUntil: "commit" });
      const light = storage === "light";
      const button = page.locator(".themeButton");
      try {
        await expect(button).toHaveAccessibleName(
          light ? "Switch to dark mode" : "Switch to light mode",
        );
        await expect(page.locator(".keyInk")).toHaveCSS(
          "opacity",
          light ? "1" : "0",
        );
        const left = await page
          .locator(".photo")
          .evaluate((el) => el.getBoundingClientRect().left);
        expect(left > 0).toBe(light);
      } finally {
        release();
      }
      await page.waitForLoadState("load");
      await button.focus();
      await expect
        .poll(() =>
          page.evaluate(() =>
            document.getAnimations().some((a) => a.id === "hero-enter"),
          ),
        )
        .toBe(true);
      await page.keyboard.press("Enter");
      await expect(button).toHaveAccessibleName(
        light ? "Switch to light mode" : "Switch to dark mode",
      );
      expect(errors).toEqual([]);
    },
  );
}

test("reversals retain playheads, preserve geometry and release effects", async ({
  page,
}) => {
  await page.goto("/");
  const button = page.locator(".themeButton");
  await button.click();
  await page.waitForFunction(() =>
    document.getAnimations().some((a) => a.id === "hero-wipe"),
  );
  const deltas = await page.evaluate(async () => {
    const selector = [".photo", "h1", ".stock", ".hero"];
    const sample = () =>
      selector.flatMap((s) => {
        const r = document.querySelector(s)!.getBoundingClientRect();
        return [r.x, r.y, r.width, r.height];
      });
    const result = [];
    const toggle = document.querySelector<HTMLButtonElement>(".themeButton")!;
    const tracks = document.getAnimations().filter((a) => a.id === "hero-wipe");
    for (const fraction of [0.1, 0.25, 0.5, 0.75, 0.97]) {
      for (const a of tracks) {
        a.pause();
        a.currentTime = fraction * 900;
      }
      const before = sample();
      toggle.click();
      const after = sample();
      result.push(Math.max(...before.map((x, i) => Math.abs(x - after[i]))));
      if (!tracks.every((a) => document.getAnimations().includes(a)))
        throw Error("replaced active timeline");
      toggle.click();
    }
    for (const a of tracks) a.play();
    return result;
  });
  expect(Math.max(...deltas)).toBeLessThan(1);
  await expect(page.locator("html")).not.toHaveAttribute("data-intent", /.+/);
  await button.focus();
  for (const delay of [110, 280, 510, 150, 90]) {
    await page.keyboard.press("Enter");
    await page.waitForTimeout(delay);
  }
  await expect(page.locator("html")).not.toHaveAttribute("data-intent", /.+/);
  await expect(button).toHaveAccessibleName("Switch to light mode");
  expect(await page.evaluate(() => localStorage.getItem("tiffany-theme"))).toBe(
    "dark",
  );
  await expect(page.locator(".stock")).toHaveCSS("opacity", "0");
  await expect(page.locator(".hero h1")).toHaveCSS("transform", "none");
  await expect(page.locator(".photo")).toHaveCSS("transform", "none");
});

test("offscreen theme switch preserves Work position", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 450 });
  await page.goto("/");
  const top = () =>
    page.locator("#work").evaluate((el) => el.getBoundingClientRect().top);
  await page.evaluate(() =>
    window.scrollTo({
      top: document.querySelector("#work")!.getBoundingClientRect().top + 120,
      behavior: "instant",
    }),
  );
  const y = await top();
  expect(y).toBeLessThan(0);
  await page
    .locator(".themeButton")
    .evaluate((button: HTMLButtonElement) => button.click());
  await page.waitForTimeout(100);
  expect(Math.abs((await top()) - y)).toBeLessThan(2);
});

test("a stalled bundle releases the opening pose and never rewinds the poster", async ({
  page,
}) => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/*.js*", async (route) => {
    await gate;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  try {
    await expect(page.locator("html")).toHaveAttribute(
      "data-opening",
      "expired",
    );
    await expect(page.locator(".signature")).toBeVisible();
    await expect(page.locator(".cutout")).toHaveCSS("opacity", "1");
  } finally {
    release();
  }
  await page.waitForLoadState("load");
  await expect(page.locator("html")).not.toHaveAttribute("data-opening", /.+/);
  expect(
    await page.evaluate(
      () =>
        document.getAnimations().filter((a) => a.id === "hero-enter").length,
    ),
  ).toBe(0);
});
