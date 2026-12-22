import { expect, test, type Page } from "@playwright/test";

// IBM's Equal Access checker, the same engine as its browser extension
const engine = require.resolve("accessibility-checker-engine/ace-window.js");

type Result = { value: [level: string, result: string]; ruleId: string; message: string; path: { dom: string } };
type Checker = { check: (node: Document, rulesets: string[]) => Promise<{ results: Result[] }> };

const failures = (page: Page) =>
  page.evaluate(async () => {
    const { ace } = window as unknown as { ace: { Checker: new () => Checker } };
    const { results } = await new ace.Checker().check(document, ["IBM_Accessibility"]);
    // "POTENTIAL" and "MANUAL" results ask a person to look; "FAIL" is a definite problem
    return results
      .filter((result) => result.value[1] === "FAIL")
      .map((result) => `${result.ruleId}: ${result.message} (${result.path.dom})`);
  });

test.describe("IBM's accessibility checker", () => {
  // The engine is added to the page, which the site's own policy wouldn't allow
  test.use({ bypassCSP: true });

  for (const path of ["/", "/about", "/services", "/works", "/works/mirelle-health", "/contact", "/privacy", "/terms", "/nowhere"]) {
    test(`finds nothing wrong on ${path}`, async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      await page.addScriptTag({ path: engine });
      // Again while the entrance animations run: text halfway through a fade has little contrast
      await expect(async () => expect(await failures(page)).toEqual([])).toPass({ timeout: 20_000 });
    });
  }
});

test("keyboard focus brings back the menu button after it hid", async ({ page }) => {
  await page.goto("/about");
  const burger = page.getByRole("button", { name: "Open menu" });
  await expect(async () => {
    await page.mouse.wheel(0, 600);
    await expect(burger).toHaveCSS("clip-path", "circle(0% at 50% 50%)", { timeout: 500 });
  }).toPass();

  await burger.focus();
  await expect(burger).toHaveCSS("clip-path", "circle(50% at 50% 50%)");
});

test.describe("forced colors (Windows high contrast)", () => {
  test.use({ forcedColors: "active" });

  test("the menu button stays visible", async ({ page }) => {
    await page.goto("/");
    const burger = page.getByRole("button", { name: "Open menu" });
    const colors = await burger.evaluate((button) => ({
      button: getComputedStyle(button).backgroundColor,
      line: getComputedStyle(button.lastElementChild!).backgroundColor,
    }));
    expect(colors.line).not.toBe(colors.button);
  });
});
