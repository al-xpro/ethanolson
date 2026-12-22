import { expect, test, type Page } from "@playwright/test";

const og = (page: Page, property: string) => page.locator(`meta[property="og:${property}"]`).getAttribute("content");
const pathOf = (url: string | null) => new URL(url!).pathname;

// The image each page is shared with: its own, or the home page's
for (const [path, title, image] of [
  ["/", "Ethan Olson | Design Engineer", "/opengraph-image"],
  ["/about", "About | Ethan Olson", "/about/opengraph-image"],
  ["/services", "Services | Ethan Olson", "/services/opengraph-image"],
  ["/works", "Works | Ethan Olson", "/works/opengraph-image"],
  ["/contact", "Contact | Ethan Olson", "/contact/opengraph-image"],
  ["/works/quarrow", "Quarrow | Ethan Olson", "/works/quarrow/opengraph-image"],
  ["/privacy", "Privacy Policy | Ethan Olson", "/opengraph-image"],
  ["/terms", "Terms & Conditions | Ethan Olson", "/opengraph-image"],
]) {
  test(`${path} is shared with its own address, title and image`, async ({ page, request }) => {
    await page.goto(path);
    // Networks follow this address: pointing home, every page would get the home page's card
    expect(pathOf(await og(page, "url"))).toBe(path);
    expect(await og(page, "title")).toBe(title);
    await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute("content", title);

    const address = new URL((await og(page, "image"))!);
    expect(address.pathname).toBe(image);
    expect(await og(page, "image:alt")).toBeTruthy();
    const response = await request.get(address.pathname + address.search);
    expect(response.headers()["content-type"]).toBe("image/png");
    // The width and height in a PNG's header
    const file = await response.body();
    expect([file.readUInt32BE(16), file.readUInt32BE(20)]).toEqual([1200, 630]);
  });
}
