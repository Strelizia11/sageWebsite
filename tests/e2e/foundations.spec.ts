import { test, expect, type Page } from "@playwright/test";

// Phase 1 foundations: docs/superpowers/specs/2026-12-08-ui-ux-responsive-design.md, sections 5, 6, 9 and 10.
const routes = [
  "/",
  "/news",
  "/examinations",
  "/results",
  "/activities",
  "/officers",
  "/members",
  "/about",
  "/contact",
  "/admin/login",
  "/no-such-page",
];

const headerHeight = (page: Page) =>
  page
    .locator("header.header")
    .evaluate((el) => el.getBoundingClientRect().height);

const css = (page: Page, selector: string, property: string) =>
  page
    .locator(selector)
    .first()
    .evaluate(
      (el, name) => getComputedStyle(el).getPropertyValue(name),
      property,
    );

const px = async (page: Page, selector: string, property = "font-size") =>
  parseFloat(await css(page, selector, property));

const expectNear = (actual: number, expected: number, label: string) =>
  expect(Math.abs(actual - expected), `${label}: ${actual}px`).toBeLessThanOrEqual(0.5);

test("header is sticky and the top strip is gone", async ({ page }) => {
  for (const [width, height] of [
    [390, 64],
    [1440, 72],
  ] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.locator(".topline")).toHaveCount(0);
    expect(await headerHeight(page)).toBe(height);
    await page.evaluate(() => window.scrollTo(0, 900));
    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeGreaterThan(0);
    expect(
      await page
        .locator("header.header")
        .evaluate((el) => el.getBoundingClientRect().top),
    ).toBe(0);
  }
});

test("scroll padding clears the header and its focus ring", async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/news");
    const padding = await page.evaluate(() =>
      parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop),
    );
    // The ring is a 3 px outline 4 px outside the control.
    expect(padding).toBeGreaterThanOrEqual((await headerHeight(page)) + 7);
  }
});

test("text is never smaller than 12 px", async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      await page.goto(route);
      const small = await page.evaluate(() => {
        const found: string[] = [];
        const walker = document.createTreeWalker(
          document.body,
          NodeFilter.SHOW_TEXT,
        );
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const el = node.parentElement;
          const text = node.textContent?.trim();
          if (!el || !text) continue;
          const rect = el.getBoundingClientRect();
          const style = getComputedStyle(el);
          if (rect.width <= 1 || rect.height <= 1) continue;
          if (style.visibility === "hidden") continue;
          const size = parseFloat(style.fontSize);
          if (size < 12)
            found.push(
              `${el.tagName.toLowerCase()}.${el.className} ${size}px "${text.slice(0, 30)}"`,
            );
        }
        return found;
      });
      expect(small, `${route} at ${width} px`).toEqual([]);
    }
  }
});

test("type follows the scale", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  expectNear(await px(page, "main h1"), 34, "display at 390");
  expectNear(await px(page, "main h2"), 24, "section heading at 390");
  expectNear(await px(page, "body"), 16, "body");
  expectNear(await px(page, "body", "line-height"), 25.6, "body leading");
  expectNear(await px(page, "main .button"), 15, "button");
  expectNear(await px(page, "footer .eyebrow"), 12, "label");
  expect(await css(page, "footer .eyebrow", "text-transform")).toBe("uppercase");
  expectNear(
    await px(page, "footer .eyebrow", "letter-spacing"),
    0.96,
    "label tracking",
  );
  expect(await css(page, "footer .eyebrow", "font-weight")).toBe("600");
  await page.goto("/news");
  expectNear(await px(page, "main h1"), 30, "page title at 390");

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  expectNear(await px(page, "main h1"), 60, "display at 1440");
  expectNear(await px(page, "main h2"), 32, "section heading at 1440");
  expectNear(
    await px(page, "#main-navigation a:not(.contact-link)"),
    14,
    "nav link",
  );
  await page.goto("/news");
  expectNear(await px(page, "main h1"), 44, "page title at 1440");
});

const smallTargets = (page: Page, scope: string) =>
  page.evaluate((selector) => {
    const found: string[] = [];
    const controls = document.querySelectorAll<HTMLElement>(
      `${selector} :is(a[href], button, select, textarea, input:not([type=hidden]), summary)`,
    );
    for (const el of controls) {
      // Links inside sentences are exempt (WCAG 2.5.8 inline exception).
      if (el.closest(".prose") || el.classList.contains("skip")) continue;
      if (el.tagName === "A" && el.closest("p")) continue;
      const box =
        el instanceof HTMLInputElement && ["checkbox", "radio"].includes(el.type)
          ? (el.closest("label") ?? el)
          : el;
      const rect = box.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      if (getComputedStyle(el).visibility === "hidden") continue;
      if (rect.width < 44 || rect.height < 44)
        found.push(
          `${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 30)}" ${Math.round(rect.width)}x${Math.round(rect.height)}`,
        );
    }
    return found;
  }, scope);

test("controls are at least 44 by 44 px", async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ["/", "/news", "/results", "/officers", "/members", "/contact"]) {
      await page.goto(route);
      expect(await smallTargets(page, "body"), `${route} at ${width} px`).toEqual([]);
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).click();
  expect(await smallTargets(page, "#main-navigation"), "open phone menu").toEqual([]);
});

test("focus ring is 3 px dark gold", async ({ page }) => {
  await page.goto("/news");
  await page.keyboard.press("Tab");
  const outline = await page.evaluate(() => {
    const style = getComputedStyle(document.activeElement as Element);
    return `${style.outlineStyle} ${style.outlineWidth} ${style.outlineColor}`;
  });
  expect(outline).toBe("solid 3px rgb(132, 101, 21)");
});

test("reduced motion keeps colour changes and drops movement", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const hoveredCardTransform = async () => {
    await page.evaluate(() => {
      document.getElementById("motion-probe")?.remove();
      const card = document.createElement("a");
      card.id = "motion-probe";
      card.className = "content-card";
      card.href = "#motion-probe";
      card.textContent = "Probe card";
      document.querySelector("main")?.prepend(card);
    });
    await page.mouse.move(0, 0);
    await page.locator("#motion-probe").hover();
    await page.waitForTimeout(400);
    return page
      .locator("#motion-probe")
      .evaluate((el) => getComputedStyle(el).transform);
  };
  const buttonTransition = () =>
    page
      .locator("main .button")
      .first()
      .evaluate((el) => {
        const style = getComputedStyle(el);
        return {
          property: style.transitionProperty,
          durations: style.transitionDuration.split(",").map(parseFloat),
        };
      });

  await page.emulateMedia({ reducedMotion: "no-preference" });
  expect((await buttonTransition()).property).toContain("transform");
  expect(await hoveredCardTransform()).toBe("matrix(1, 0, 0, 1, 0, -2)");

  await page.emulateMedia({ reducedMotion: "reduce" });
  const reduced = await buttonTransition();
  expect(reduced.property).toContain("color");
  expect(reduced.property).not.toContain("transform");
  for (const duration of reduced.durations)
    expect(duration).toBeLessThanOrEqual(0.15);
  expect(await hoveredCardTransform()).toBe("none");
});
