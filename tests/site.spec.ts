import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { pages, projects } from "../src/content";
const shot = async (p: Page, name: string, fullPage = false) => {
  if (test.info().project.name !== "chromium") return;
  await p.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((img) => {
        img.loading = "eager";
        return img.decode().catch(() => {});
      }),
    );
  });
  await p.waitForTimeout(650);
  await p.screenshot({
    path: "reports/review/latest/" + name + ".png",
    fullPage,
    animations: "disabled",
  });
};
test("accessibility and route integrity", async ({ page: p }) => {
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", (r) => {
    if (r.status() >= 400 || r.url().includes("/_vercel/insights"))
      errors.push(r.url());
  });
  for (const item of pages) {
    await p.goto(item.path);
    await expect(p.locator("h1")).toHaveCount(1);
    await expect(p).toHaveTitle(item.title);
    await shot(p, item.slug, true);
    for (const width of [1440, 768, 390, 320]) {
      await p.setViewportSize({ width, height: 900 });
      expect
        .soft(
          await p.evaluate(() => document.documentElement.scrollWidth),
          item.slug,
        )
        .toBeLessThanOrEqual(width + 1);
    }
    await p.setViewportSize({ width: 1440, height: 950 });
    const result = await new AxeBuilder({ page: p })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    for (const v of result.violations)
      errors.push(item.slug + " " + v.id + " " + v.nodes[0].html.slice(0, 130));
  }
  expect(errors).toEqual([]);
});
test("menu, history and work", async ({ page: p }) => {
  await p.goto("/");
  await p.locator("#work").scrollIntoViewIfNeeded();
  await p.getByRole("button", { name: "Index" }).click();
  await shot(p, "index");
  await p.getByLabel("Next preview").click();
  await expect(p.locator(".preview>a")).toHaveAttribute(
    "href",
    "/home/stonecrop",
  );
  await p.getByLabel("Grid", { exact: true }).click();
  await shot(p, "grid", true);
  await p.reload();
  await expect(p.locator(".gridMode")).toBeVisible();
  await p.getByLabel("Index", { exact: true }).click();
  await p.locator(".rows a").first().click();
  await expect(p).toHaveURL(/meximodo/);
  await p.goBack();
  await p.goForward();
  await expect(p).toHaveURL(/meximodo/);
  await p.locator("header nav a").nth(1).click();
  await expect(p).toHaveURL(/about/);
  await p.goto("/");
  for (const width of [800, 390]) {
    await p.setViewportSize({ width, height: 844 });
    await shot(p, "home-" + width);
  }
  const open = p.getByLabel("Open menu");
  await open.focus();
  await open.click();
  await shot(p, "menu");
  await p.keyboard.press("Escape");
  await expect(open).toBeFocused();
  await open.click();
  await p.locator("dialog nav a").last().click();
  await expect(p).toHaveURL(/contact/);
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.goto("/");
  await shot(p, "reduced");
  expect((await p.goto("/absent"))?.status()).toBe(404);
  await shot(p, "404");
});
test("gallery, project navigation and copy", async ({ page: p }) => {
  await p.addInitScript(() => {
    Object.defineProperty(navigator, "share", { value: undefined });
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: (value: string) => (sessionStorage.copy = value) },
    });
  });
  await p.goto(projects[5].path);
  await p.getByText("Share project").click();
  await expect(p.getByText("Link copied")).toBeVisible();
  expect(await p.evaluate(() => sessionStorage.copy)).toBe(p.url());
  const piece = p.locator(".piece").first();
  await piece.click();
  await p.keyboard.press("ArrowRight");
  await expect(p.locator(".lightbox")).toContainText("Yellowstone Magic");
  await shot(p, "gallery");
  await p.keyboard.press("ArrowLeft");
  await p.keyboard.press("Escape");
  await expect(piece).toBeFocused();
  await p.locator(".adjacent a").last().click();
  await expect(p).toHaveURL(/meximodo/);
  await p.locator(".adjacent a").first().click();
  await expect(p).toHaveURL(/blaseball/);
});
test("validation, error, retry and simulated delivery", async ({ page: p }) => {
  await p.goto("/contact");
  const button = p.getByText("Send message");
  await button.click();
  await expect(p.locator("[aria-invalid=true]")).toHaveCount(5);
  await shot(p, "validation");
  for (const [i, v] of [
    "Test",
    "Example",
    "test@example.org",
    "Test",
    "Test message",
  ].entries())
    await p.locator("label input,textarea").nth(i).fill(v);
  let count = 0;
  await p.route("**/api/contact", async (r) => {
    count++;
    await new Promise((resolve) => setTimeout(resolve, 300));
    await r.fulfill({
      status: count === 1 ? 503 : 200,
      json: { mode: "demo" },
    });
  });
  await button.click();
  await expect(p.getByText("Sending…")).toBeDisabled();
  await expect(p.getByText(/could not be confirmed/)).toBeVisible();
  await expect(p.locator("textarea")).toHaveValue("Test message");
  await button.click();
  await expect(p.getByText(/was not delivered/)).toBeVisible();
  await shot(p, "demo");
  await p.unroute("**/api/contact");
  await p.route("**/api/contact", (r) =>
    r.fulfill({ json: { mode: "accepted" } }),
  );
  await p.getByText("Return to form").click();
  await button.click();
  await expect(p.getByText(/accepted for delivery/)).toBeVisible();
  expect(count).toBe(2);
});
test("local API demo and honeypot", async ({ request, baseURL }) => {
  const data = {
    first: "Test",
    last: "Demo",
    subject: "Hello",
    email: "demo@example.org",
    message: "Local validation",
    website: "",
  };
  const headers = { Origin: baseURL! };
  const res = await request.post("/api/contact", { data, headers });
  expect(await res.json()).toEqual({ mode: "demo" });
  expect(
    (
      await request.post("/api/contact", {
        headers,
        data: { ...data, website: "trap" },
      })
    ).status(),
  ).toBe(422);
});
