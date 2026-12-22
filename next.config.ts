import type { NextConfig } from "next";

// What the pages may load, and from where. Inline scripts are allowed: Next.js streams its
// data in them, and nonces would make every page dynamic instead of prerendered.
// Development keeps the defaults (hot reload needs eval).
// Umami (when configured): its script's origin, and the gateway it reports to.
const umamiScript = process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL
  ? new URL(process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL).origin
  : "";
const umamiReport = umamiScript ? "https://gateway.umami.is" : "";

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${umamiScript}`.trim(),
  "style-src 'self' 'unsafe-inline'",
  // Storyblok's image service, and the textures the 3D figure builds in the browser
  "img-src 'self' data: blob: https://a.storyblok.com",
  "media-src 'self' https://a.storyblok.com",
  "font-src 'self'",
  `connect-src 'self' ${umamiReport}`.trim(),
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  // Only Storyblok's Visual Editor may show the site in a frame
  "frame-ancestors 'self' https://app.storyblok.com",
  // No upgrade-insecure-requests: Vercel serves HTTPS only already (HSTS), and Safari would
  // upgrade a local production build's http://localhost requests and lose its stylesheet
].join("; ");

const securityHeaders = [
  ...(process.env.NODE_ENV === "production"
    ? [{ key: "Content-Security-Policy", value: contentSecurityPolicy }]
    : []),
  // For browsers without frame-ancestors; the others follow the policy above
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
];

const draftCookie = { type: "cookie", key: "__prerender_bypass" } as const;

// Agents ask for Markdown with this header; browsers never do
const wantsMarkdown = { type: "header", key: "accept", value: ".*text/markdown.*" } as const;

const nextConfig: NextConfig = {
  // Media uploaded in Storyblok (resized by Storyblok's own image service, see CmsImage)
  images: {
    remotePatterns: [{ protocol: "https", hostname: "a.storyblok.com" }],
    // Up to 1920: the photos aren't larger, and Next.js's defaults (2048 and 3840) would only
    // scale them up. Fewer widths also keep every srcset in the page short.
    deviceSizes: [640, 828, 1080, 1920],
    imageSizes: [128, 256, 384],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async rewrites() {
    return {
      // In draft mode (the Visual Editor), the pages render through app/live, which alone
      // loads Storyblok's SDK. Checked before the prerendered pages, on the cookie draft mode sets.
      beforeFiles: [
        { source: "/", destination: "/live", has: [draftCookie] },
        { source: "/:page(about|services|works|contact|privacy|terms)", destination: "/live/:page", has: [draftCookie] },
        { source: "/works/:slug([^/.]+)", destination: "/live/works/:slug", has: [draftCookie] },
        // Any page asked for as Markdown, at its own address: its .md twin answers, or a
        // Markdown 404. Decided in the routing, so the pages stay static. Next.js's and
        // Vercel's own paths, the API and anything with a file extension are left alone; so is
        // /md itself, because each of these rules also sees what the one before it returned.
        { source: "/", destination: "/md", has: [wantsMarkdown] },
        {
          source: "/:path((?!_next/|_vercel/|api/|(?:live|md)(?:/|$))(?!.*opengraph-image)(?!.*\\.\\w+$).+)",
          destination: "/md/:path",
          has: [wantsMarkdown],
        },
      ],
      // Markdown versions of the pages for agents (app/md, lib/llms.ts)
      afterFiles: [
        { source: "/index.md", destination: "/md" },
        { source: "/works/:slug.md", destination: "/md/works/:slug" },
        { source: "/:page.md", destination: "/md/:page" },
      ],
      fallback: [],
    };
  },
};

export default nextConfig;
