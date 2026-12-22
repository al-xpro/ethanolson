import type { Metadata } from "next";
import { shareImages } from "@/content/ui";
import { site } from "@/content/site";
import { markdownPath } from "@/lib/markdown-path";

/**
 * A page's metadata. Its Open Graph address and title have to be its own: the networks where a
 * link is shared follow the address, and would show the home page's card for every page. The
 * image comes from the opengraph-image file next to the page.
 */
export function pageMetadata({
  title,
  description,
  path,
  homeImage = false,
}: {
  title: string;
  description: string;
  path: string;
  /** For pages without an image of their own */
  homeImage?: boolean;
}): Metadata {
  // The layout's template adds the site's name to every title, these two included
  const card = {
    title,
    description,
    ...(homeImage && { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: shareImages.home }] }),
  };
  return {
    title,
    description,
    alternates: { canonical: path, types: { "text/markdown": markdownPath(path) } },
    openGraph: { type: "website", siteName: site.name, url: path, ...card },
    twitter: { card: "summary_large_image", ...card },
  };
}
