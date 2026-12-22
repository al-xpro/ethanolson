"use client";

import Image, { type ImageLoader, type ImageProps } from "next/image";
import type { Media } from "@/lib/cms/fields";

// Storyblok resizes and compresses its own images: /m/<width>x0 returns the width asked for,
// as WebP when the browser accepts it
const storyblokLoader: ImageLoader = ({ src, width, quality }) => `${src}/m/${width}x0/filters:quality(${quality ?? 75})`;

/** A plain URL for media used outside <Image>, like a video poster: resized when it's in Storyblok */
export const mediaSrc = (media: Media, width: number) =>
  media.src.startsWith("https://a.storyblok.com/") && !/\.svg$/i.test(media.src)
    ? storyblokLoader({ src: media.src, width, quality: 70 })
    : media.src;

/** An image from the content: a file in public/ or an asset in Storyblok, with its size and blur preview */
export function CmsImage({
  media,
  alt,
  ...props
}: Omit<ImageProps, "src" | "width" | "height" | "alt" | "placeholder" | "blurDataURL" | "fill"> & {
  media: Media;
  alt?: string;
}) {
  const remote = media.src.startsWith("https://a.storyblok.com/");
  const svg = /\.svg$/i.test(media.src);
  return (
    <Image
      src={media.src}
      width={media.width || 1600}
      height={media.height || 1000}
      alt={alt ?? media.alt}
      // The preview itself, stretched over the image's box: scaling 16px up already blurs it.
      // Next.js's "blur" would wrap each one in 700 characters of SVG filter, in the page
      placeholder={(media.blurDataURL as `data:image/${string}` | undefined) ?? "empty"}
      loader={remote && !svg ? storyblokLoader : undefined}
      // Vector art is sent as it is
      unoptimized={svg}
      {...props}
    />
  );
}
