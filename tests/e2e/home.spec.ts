import { test, expect, type Page } from "@playwright/test";

// Homepage: docs/superpowers/specs/2026-12-08-ui-ux-responsive-design.md, sections 8.1 and 9.
const heroAnimations = (page: Page) =>
  page
    .locator(".home-hero")
    .evaluate((el) => el.getAnimations({ subtree: true }).length);

test("the pen draws itself once per session", async ({ page }) => {
  await page.goto("/");
  const hero = page.locator(".home-hero");
  await expect(page.locator(".pen-rule")).toHaveAttribute("aria-hidden", "true");
  await expect(hero).toHaveAttribute("data-entrance", "play");
  await expect(page.locator(".pen-line")).toHaveCSS("animation-name", "pen-line-draw");

  // A reload is a full page load: the inline script decides before paint.
  await page.reload();
  await expect(hero).toHaveAttribute("data-entrance", "done");
  await expect(page.locator(".pen-line")).toHaveCSS("animation-name", "none");
  expect(await heroAnimations(page)).toBe(0);

  // A client-side visit back home: the layout effect decides.
  await page.goto("/about");
  await page.evaluate(() => Object.assign(window, { stayedOnPage: true }));
  await page.getByRole("link", { name: "UDD-SAGE home" }).click();
  await expect(page).toHaveURL("/");
  expect(await page.evaluate(() => "stayedOnPage" in window)).toBe(true);
  await expect(hero).toHaveAttribute("data-entrance", "done");
  expect(await heroAnimations(page)).toBe(0);
});

test("with reduced motion the hero stands still and the pen stays visible", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".pen-line")).toBeVisible();
  await expect(page.locator(".pen-star")).toBeVisible();
  expect(await heroAnimations(page)).toBe(0);
});

test("status tiles lead to examinations, results and activities", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".tile-exam")).toHaveAttribute("href", /^\/examinations(\/|$)/);
  await expect(page.locator(".tile-results")).toHaveAttribute("href", /^\/results(\/|$)/);
  await expect(page.locator(".tile-activity")).toHaveAttribute("href", /^\/activities(\/|$)/);
});

test("the four committees are always listed", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".committee-list li")).toHaveText([
    "Projects and Development",
    "Finance",
    "Graphics and Media Information",
    "Internal and External Affairs",
  ]);
  await expect(page.getByRole("link", { name: "Meet the officers" })).toHaveAttribute(
    "href",
    "/officers",
  );
});
