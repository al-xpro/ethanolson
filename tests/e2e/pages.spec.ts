import { expect, test, type Page } from "@playwright/test";

// The home page's scroll scenes set themselves up after it loads: the deck's pin moves it
// into a wrapper, which drops any focus already inside it, and focus before React hydrates
// isn't seen at all. A person tabs long after that; tests wait for the same moment.
const scenesReady = (page: Page) =>
  page.waitForFunction(() => document.querySelector("#testimonials .pin-spacer"), null, { timeout: 30_000 });

test("the menu links to every page, and marks the current one", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole("navigation", { name: "Main" });
  await expect(menu.getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");

  await menu.getByRole("link", { name: "Services" }).click();
  await expect(page).toHaveURL(/\/services$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Services");
});

test("the home works gallery links to the projects", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /^Fieldbook, Editorial platform/ }).first().click();
  await expect(page).toHaveURL(/\/works\/fieldbook$/);
});

test("the about page is in the menu", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.getByRole("heading", { level: 2, name: "Experience" })).toBeVisible();
});

test("a project opens from the works list, and links back", async ({ page }) => {
  await page.goto("/works");
  await page.getByRole("link", { name: /Mirelle Health/ }).click();
  await expect(page).toHaveURL(/\/works\/mirelle-health$/);
  // The name, not the text: the letters are split for the animation, next to a copy that's read
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName("Mirelle Health");

  await page.getByRole("link", { name: /All works/ }).click();
  await expect(page).toHaveURL(/\/works$/);
});

test("unknown pages show the 404 page", async ({ page }) => {
  const response = await page.goto("/works/does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Lost in the grid");
});

test("the footer links to the legal pages", async ({ page }) => {
  await page.goto("/");
  await scenesReady(page);
  const footer = page.getByRole("contentinfo");
  const privacy = footer.getByRole("link", { name: "Privacy Policy" });

  // Keyboard users reach the footer: focusing a link scrolls it into view
  await privacy.focus();
  await expect(privacy).toBeInViewport();

  await privacy.click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Privacy");

  const terms = page.getByRole("contentinfo").getByRole("link", { name: "Terms & Conditions" });
  await terms.focus();
  await terms.click();
  await expect(page).toHaveURL(/\/terms$/);
});

test("the footer shows the studio's VAT number", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("contentinfo")).toContainText("AlxPro (opens in a new tab) · VAT IT03164000303");
});

test("a footer link opens the next page at its top", async ({ page }) => {
  await page.goto("/services");
  // Down to the end with the wheel, like a visitor, so the footer shows
  await expect(async () => {
    await page.mouse.wheel(0, 3000);
    const atEnd = await page.evaluate(
      () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
    );
    expect(atEnd).toBe(true);
  }).toPass();

  // A click focuses the link, and the footer stays mounted on the next page
  await page.getByRole("contentinfo").getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  // The new page is measured again just after it opens: it has to stay at the top
  await page.waitForTimeout(1000);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test("a page heading waits for its entrance instead of showing twice", async ({ page }) => {
  // Hold the JavaScript back, as on a slow first visit
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route(/\/_next\/static\/chunks\/.+\.js$/, async (route) => {
    await held;
    await route.continue();
  });

  await page.goto("/about", { waitUntil: "commit" });
  // Server-rendered, but not shown yet (a role query would skip a hidden heading)
  const heading = page.locator("h1");
  await expect(heading).toBeAttached();
  await expect(heading).toBeHidden();

  release();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("focusing a testimonial link brings its card to the front", async ({ page }) => {
  await page.goto("/");
  await scenesReady(page);
  const link = page.locator(".testimonial-card").nth(2).getByRole("link");
  await link.focus();
  await expect(async () => {
    const onTop = await link.evaluate((element) => {
      const box = element.getBoundingClientRect();
      const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      return element === hit || element.contains(hit);
    });
    expect(onTop).toBe(true);
  }).toPass();
});

test("the footer links to the page as agents read it", async ({ page, request }) => {
  await page.goto("/works/quarrow");
  const link = page.getByRole("link", { name: "View as an agent" });
  await expect(link).toHaveAttribute("href", "/llms.txt?page=%2Fworks%2Fquarrow");

  // It opens a new tab, and says so
  await expect(link).toHaveAccessibleName("View as an agent (opens in a new tab)");

  const markdown = await request.get("/llms.txt?page=/works/quarrow");
  expect(await markdown.text()).toContain("# Quarrow");
  expect((await request.get("/llms.txt?page=/home")).ok()).toBe(true);
  expect((await request.get("/llms.txt?page=/nowhere")).status()).toBe(404);
});

test.describe("on phones", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the minimap opens the headings and jumps to one", async ({ page }) => {
    await page.goto("/privacy");
    await page.locator("#who-processes-the-data-for-me").scrollIntoViewIfNeeded();
    await page.getByRole("button", { name: "On this page" }).click();

    const panel = page.getByRole("navigation", { name: "On this page" });
    await panel.getByRole("link", { name: "Cookies" }).click();
    await expect(page).toHaveURL(/#cookies$/);
    await expect(page.locator("#cookies")).toBeInViewport();
    await expect(panel).toBeHidden();
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("testimonials are listed one after the other", async ({ page }) => {
    await page.goto("/");
    const cards = page.locator(".testimonial-card");
    await expect(cards).toHaveCount(4);
    const first = await cards.nth(0).boundingBox();
    const second = await cards.nth(1).boundingBox();
    expect(second!.y).toBeGreaterThan(first!.y + first!.height);
  });
});
