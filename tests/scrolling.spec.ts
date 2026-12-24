import { expect, test, type Page } from "@playwright/test";

const position = (page: Page) =>
  page.evaluate(() => ({
    y: scrollY,
    range: document.documentElement.scrollHeight - innerHeight,
    top: document.querySelector("main")!.getBoundingClientRect().top,
    height: innerHeight,
    view: document.documentElement.dataset.view || "grid",
    theme: document.documentElement.dataset.theme || "dark",
  }));

async function move(
  page: Page,
  input: string | number,
  direction: number,
  blocked = false,
) {
  const before = await position(page);
  expect(direction > 0 ? before.range - before.y : before.y).toBeGreaterThan(1);
  if (typeof input === "number") await page.mouse.wheel(0, input);
  else await page.keyboard.press(input);
  const moved = () =>
    position(page).then(({ y }) => (y - before.y) * direction > 1);
  if (!blocked) await expect.poll(moved).toBe(true);
  await page.waitForTimeout(typeof input === "string" ? 950 : 500);
  const after = await position(page);
  await page.waitForTimeout(140);
  const settled = await position(page);
  console.log(
    test.info().project.name,
    before.height,
    before.theme,
    before.view,
    input,
    before.y,
    after.y,
    after.range,
    settled.y,
  );
  expect(await moved()).toBe(!blocked);
  expect(Math.abs(settled.y - after.y)).toBeLessThanOrEqual(1);
  expect(
    Math.abs(settled.top - before.top + settled.y - before.y),
  ).toBeLessThanOrEqual(1);
}

const toggle = (page: Page) =>
  page.locator(".themeButton").evaluate((el: HTMLButtonElement) => el.click());
const done = async (page: Page) =>
  expect(page.locator("[data-wipe]")).toHaveCount(0);

for (const view of ["grid", "index"])
  test(
    "native scrolling before and after wipes in " + view,
    async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 1250 });
      await page.addInitScript((v) => {
        localStorage.view = v;
      }, view);
      await page.goto("/");
      await page.waitForTimeout(1500);
      for (const h of [1250, 1194]) {
        await page.setViewportSize({ width: 1280, height: h });
        await page.waitForTimeout(220);
        for (const t of ["dark", "light"]) {
          await page.mouse.move(340, 260);
          await move(page, 240, 1);
          await page.mouse.move(890, 880);
          await move(page, -900, -1);
          await toggle(page);
          await done(page);
          await expect(page.locator("html")).toHaveAttribute(
            "data-theme",
            t === "light" ? "dark" : "light",
          );
        }
      }
      for (const key of [
        "PageDown",
        "PageUp",
        "End",
        "Home",
        "ArrowDown",
        "ArrowUp",
        "Space",
        "Shift+Space",
      ])
        await move(
          page,
          key,
          ["PageDown", "End", "ArrowDown", "Space"].includes(key) ? 1 : -1,
        );
      await toggle(page);
      await page.waitForTimeout(340);
      await toggle(page);
      await move(page, 180, 1);
      await done(page);
      await move(page, -600, -1);
    },
  );

test("detect blocked input, then verify the same gesture after Work and layout changes", async ({
  page,
}) => {
  await page.goto("/");
  await page.waitForTimeout(1600);
  await page.mouse.move(400, 300);
  // WebKit can dispatch a noncancelable wheel. Exercise a cancelable key there.
  const keyboard = test.info().project.name === "webkit";
  await page.evaluate(
    (keyboard) =>
      window.addEventListener(
        keyboard ? "keydown" : "wheel",
        (e) => e.preventDefault(),
        {
          once: true,
          passive: false,
        },
      ),
    keyboard,
  );
  await move(page, keyboard ? "PageDown" : 320, 1, true);
  await move(page, keyboard ? "PageDown" : 320, 1);
  await move(page, -1600, -1);
  await page.locator("#top nav a").first().click();
  await page.waitForTimeout(800);
  await move(page, -180, -1);
  await move(page, 180, 1);
  for (const label of ["Index", "Grid"]) {
    await page.getByLabel(label, { exact: true }).click();
    await page.waitForTimeout(1100);
    if (label === "Index") await page.getByLabel("Next preview").click();
    await page.mouse.move(750, 400);
    await move(page, -2500, -1);
    await move(page, 3000, 1);
  }
  await move(page, "Home", -1);
  await page.locator(".rows a").first().click();
  await page.waitForURL("**/home/meximodo");
  await page.waitForTimeout(850);
  await move(page, 400, 1);
  await move(page, -900, -1);
  await page.goBack();
  await page.waitForTimeout(950);
  await move(page, 230, 1);
  await move(page, -1500, -1);
  await page.goForward();
  await page.waitForTimeout(900);
  await move(page, 230, 1);
  await move(page, -900, -1);
});

test("drawer releases native scrolling on Escape and desktop resize", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const action of ["Escape", "resize"]) {
    await page.getByLabel("Open menu").click();
    await expect(page.locator("html")).toHaveCSS("overflow-y", "hidden");
    if (action === "Escape") await page.keyboard.press("Escape");
    else await page.setViewportSize({ width: 1280, height: 800 });
    await expect(page.locator("dialog.drawer")).not.toBeVisible();
    await page.mouse.move(240, 320);
    await move(page, 300, 1);
    await move(page, -600, -1);
  }
});
