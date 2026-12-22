// @vitest-environment node
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { stripWebpMetadata } from "../blur";

const image = () => sharp({ create: { width: 16, height: 9, channels: 3, background: "#456" } });

describe("stripWebpMetadata", () => {
  it("drops the metadata and keeps the picture", async () => {
    const file = await image()
      .withExif({ IFD0: { Copyright: "A long notice ".repeat(100) } })
      .webp()
      .toBuffer();
    const stripped = stripWebpMetadata(file);
    expect(stripped.length).toBeLessThan(file.length - 1000);

    const metadata = await sharp(stripped).metadata();
    expect(metadata).toMatchObject({ format: "webp", width: 16, height: 9 });
    expect(metadata.exif).toBeUndefined();
    expect(await sharp(stripped).raw().toBuffer()).toEqual(await sharp(file).raw().toBuffer());
  });

  it("leaves other files, and files without metadata, as they are", async () => {
    const plain = await image().webp().toBuffer();
    expect(stripWebpMetadata(plain)).toEqual(plain);
    const jpeg = await image().jpeg().toBuffer();
    expect(stripWebpMetadata(jpeg)).toEqual(jpeg);
  });
});
