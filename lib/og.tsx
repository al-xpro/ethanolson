import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactNode } from "react";
import { site } from "@/content/site";
import type { Header } from "@/lib/cms/model";

// The images that stand for a page when its link is shared (opengraph-image.tsx in each route):
// the site's page header, with one piece of the page's own design next to it. The words come
// from the content, so they follow what's published.

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export const MARGIN = 64;
const TITLE = 112;
const titleTop = 108;

const dataUrl = (type: string, file: Buffer) => `data:${type};base64,${file.toString("base64")}`;

/** The hero's 3D figure, caught with its lights on (assets/og) */
export const figure = async () => dataUrl("image/png", await readFile(join(process.cwd(), "assets/og/figure.png")));
/** The cover of the Mirelle Health project (assets/og) */
export const cover = async () => dataUrl("image/jpeg", await readFile(join(process.cwd(), "assets/og/cover.jpg")));
/** The about page's portrait */
export const portrait = async () => dataUrl("image/jpeg", await readFile(join(process.cwd(), "public/images/about.jpg")));

/** Where the line under the title sits: the space below it is free for a page's own design */
export const ruleTop = (titleLines = 1) => titleTop + titleLines * TITLE + 26;

export async function ogImage({
  header,
  titleLines = [header.title],
  text = true,
  behind,
  children,
}: {
  header: Header;
  titleLines?: string[];
  /** The header's text, under the line */
  text?: boolean;
  /** Drawn under the header, like the hero's figure */
  behind?: ReactNode;
  children?: ReactNode;
}) {
  const rule = ruleTop(titleLines.length);
  return new ImageResponse(
    (
      <div style={{ position: "relative", display: "flex", width: "100%", height: "100%", background: "#111", color: "#fff", fontFamily: "Playfair" }}>
        {behind}
        <div style={{ position: "absolute", left: MARGIN, top: 62, fontSize: 20, letterSpacing: 8, textTransform: "uppercase", color: "rgba(255,255,255,0.85)" }}>
          {header.subtitle}
        </div>
        <div style={{ position: "absolute", left: MARGIN - 4, top: titleTop, display: "flex", flexDirection: "column", fontSize: TITLE, lineHeight: 1, textTransform: "uppercase" }}>
          {titleLines.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 0, top: rule, width: size.width, height: 2, background: "#fff" }} />
        {text && (
          <div style={{ position: "absolute", left: MARGIN, top: rule + 26, display: "flex", flexDirection: "column", fontSize: 30, lineHeight: 1.5, letterSpacing: 0.6, color: "rgba(255,255,255,0.8)" }}>
            {header.text.split("\n").filter(Boolean).map((line) => (
              <div key={line}>{line}</div>
            ))}
          </div>
        )}
        {children}
        <div style={{ position: "absolute", left: MARGIN, bottom: 50, display: "flex", gap: 18, fontSize: 22, letterSpacing: 0.5 }}>
          <div>{site.name}</div>
          <div style={{ color: "rgba(255,255,255,0.55)" }}>{new URL(site.url).host}</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Playfair", data: await readFile(join(process.cwd(), "assets/fonts/Playfair-Regular.ttf")), weight: 400, style: "normal" }],
    }
  );
}
