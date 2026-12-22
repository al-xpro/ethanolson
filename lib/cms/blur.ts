// The metadata chunks of a WebP file, and the flags that announce them in its header
const metadata: Record<string, number> = { ICCP: 0x20, "EXIF": 0x08, "XMP ": 0x04 };

/**
 * A WebP file without its metadata. Storyblok keeps a photo's EXIF data when it resizes it,
 * which made a 138-byte blur preview weigh 4 KB, inlined in the page.
 */
export function stripWebpMetadata(file: Buffer): Buffer {
  if (file.toString("latin1", 0, 4) !== "RIFF" || file.toString("latin1", 8, 12) !== "WEBP") return file;
  const chunks: Buffer[] = [];
  let flags = 0;
  for (let start = 12; start + 8 <= file.length; ) {
    const type = file.toString("latin1", start, start + 4);
    const size = file.readUInt32LE(start + 4);
    // Chunks are padded to an even length
    const end = start + 8 + size + (size % 2);
    if (type in metadata) flags |= metadata[type];
    else chunks.push(Buffer.from(file.subarray(start, end)));
    start = end;
  }
  if (chunks[0]?.toString("latin1", 0, 4) === "VP8X") chunks[0][8] &= ~flags;
  const body = Buffer.concat(chunks);
  const header = Buffer.from(file.subarray(0, 12));
  header.writeUInt32LE(body.length + 4, 4);
  return Buffer.concat([header, body]);
}
