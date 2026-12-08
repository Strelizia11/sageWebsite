import { test, expect, type Page } from "@playwright/test";

// Homepage: the scroll journey through the seal's pen (src/components/pen-journey.tsx) and the
// ink line that marks each section (src/components/ink-mark.tsx).
const ARRIVAL = "-54 -38 140 140";

// The view box's size shrinks from 140 drawing units as the view closes in on the nib's hole.
const viewSize = async (page: Page) =>
  Number((await page.locator(".pen-hero").getAttribute("viewBox"))?.split(" ")[2]);

const doors = (page: Page) =>
  page
    .locator(".hero-title > span")
    .evaluateAll((spans) =>
      spans.map((el) => ({
        transform: (el as HTMLElement).style.transform,
        opacity: Number(getComputedStyle(el).opacity),
      })),
    );

// Scrolls a share of the way through the dive (the track's scroll length).
const scrollDive = (page: Page, share: number) =>
  page.evaluate((share) => {
    const track = document.querySelector<HTMLElement>(".pen-track")!;
    const stage = document.querySelector<HTMLElement>(".pen-stage")!;
    window.scrollTo(0, (track.offsetHeight - stage.offsetHeight) * share);
  }, share);

test("scrolling dives through the pen while the headline parts sideways", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".pen-hero")).toHaveAttribute("viewBox", ARRIVAL);
  await scrollDive(page, 0.5);
  await expect.poll(() => viewSize(page)).toBeLessThan(40);
  // The stage stays pinned under the 72 px header for the whole dive.
  expect(
    await page.locator(".pen-stage").evaluate((el) => el.getBoundingClientRect().top),
  ).toBe(72);
  const [left, right] = await doors(page);
  expect(left.transform).toMatch(/^translateX\(-/);
  expect(right.transform).toMatch(/^translateX\(\d/);
  expect(left.opacity).toBe(0);
});

test("on a phone the headline parts up and down around the pen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await scrollDive(page, 0.1);
  await expect.poll(async () => (await doors(page))[0].transform).toMatch(/^translateY\(-/);
  expect((await doors(page))[1].transform).toMatch(/^translateY\(\d/);
});

test("the ink line draws down to every star", async ({ page }) => {
  await page.goto("/");
  const stars = page.locator('[data-ink="star"]');
  await expect(stars.last()).toHaveAttribute("data-lit", "0");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect
    .poll(() =>
      stars.evaluateAll((els) => els.every((el) => (el as SVGElement).dataset.lit === "1")),
    )
    .toBe(true);
  await expect
    .poll(() =>
      page
        .locator('[data-ink="segment"]')
        .evaluateAll((els) =>
          els.every((el) => (el as HTMLElement).style.transform === "scaleY(1)"),
        ),
    )
    .toBe(true);
});

test("with reduced motion the hero is one still screen", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const stage = page.locator(".pen-stage");
  const height = (el: Element) => el.getBoundingClientRect().height;
  await expect(stage).toHaveCSS("position", "relative");
  // No scroll length is added for a dive: the track is just the stage.
  expect(await page.locator(".pen-track").evaluate(height)).toBe(await stage.evaluate(height));
  const star = page.locator('[data-ink="star"]').last();
  await expect(star).toHaveAttribute("data-lit", "0");
  // An unlit star only fades: no turn, no scale.
  await expect(star).toHaveCSS("transform", "none");
  await page.evaluate(() => window.scrollTo(0, 300));
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );
  await expect(page.locator(".pen-hero")).toHaveAttribute("viewBox", ARRIVAL);
  expect((await doors(page)).map((door) => door.transform)).toEqual(["", ""]);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(star).toHaveAttribute("data-lit", "1");
});

test("the glance tiles lead to examinations, results and activities", async ({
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
    "Information and Graphics",
    "Business and Finance",
    "Internal and External Affairs",
    "Projects and Development",
  ]);
  await expect(page.getByRole("link", { name: "Meet the Officers" })).toHaveAttribute(
    "href",
    "/officers",
  );
});
