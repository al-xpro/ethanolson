import { expect, test } from "@playwright/test";

const markdown = { headers: { accept: "text/markdown" } };

for (const [path, heading] of [
  ["/", "# Ethan Olson | Design Engineer"],
  ["/about", "# About"],
  ["/works/quarrow", "# Quarrow"],
]) {
  test(`${path} answers in Markdown when asked to`, async ({ request }) => {
    const response = await request.get(path, markdown);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("text/markdown");
    expect(response.headers()["vary"]).toMatch(/\bAccept\b/);
    expect(await response.text()).toContain(heading);
  });
}

test("a missing page is a 404 in Markdown, with somewhere to go", async ({ request }) => {
  for (const path of ["/nowhere", "/works/nowhere", "/nowhere/at/all", "/nowhere.md"]) {
    const response = await request.get(path, markdown);
    expect(response.status(), path).toBe(404);
    expect(response.headers()["content-type"], path).toContain("text/markdown");
    expect(await response.text(), path).toContain("/llms.txt");
  }
});

test("browsers and files get what they always did", async ({ request }) => {
  const page = await request.get("/", { headers: { accept: "text/html,application/xhtml+xml,*/*;q=0.8" } });
  expect(page.headers()["content-type"]).toContain("text/html");
  const missing = await request.get("/nowhere");
  expect(missing.status()).toBe(404);
  expect(missing.headers()["content-type"]).toContain("text/html");
  expect((await request.get("/robots.txt", markdown)).headers()["content-type"]).toContain("text/plain");
  expect((await request.get("/opengraph-image", markdown)).headers()["content-type"]).toContain("image/png");
});

test("llms.txt says when to use the site, and when not to", async ({ request }) => {
  const text = await (await request.get("/llms.txt")).text();
  expect(text).toContain("## When to use this site");
  expect(text).toContain("Not a fit: hiring Ethan Olson");
});

test("the structured data describes the real author, not the persona", async ({ page }) => {
  await page.goto("/");
  const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(data["@type"]).toBe("WebSite");
  expect(data.creator).toMatchObject({ "@type": "Person", name: "Alex Prostamo", jobTitle: "Full Stack Developer" });
  expect(data.creator.description).toBeTruthy();
  expect(data.creator.sameAs.length).toBeGreaterThan(0);
});
