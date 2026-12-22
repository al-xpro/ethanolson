import { shareImages } from "@/content/ui";
import { loadContact } from "@/lib/cms/load";
import { ogImage, ruleTop } from "@/lib/og";

export { contentType, size } from "@/lib/og";
export const alt = shareImages.contact;

const LINE = 132;

// The page's two lines of large words, one outlined, sliding past the edges
export default async function OpengraphImage() {
  const { content } = await loadContact();
  const words = `${content.marquee} · `.repeat(3).toUpperCase();
  const line = { position: "absolute", fontSize: LINE, lineHeight: 1, whiteSpace: "nowrap" } as const;
  return ogImage({
    header: content.header,
    text: false,
    children: (
      <div style={{ position: "absolute", left: 0, top: ruleTop(), display: "flex", width: 1200, height: 300, overflow: "hidden" }}>
        <div style={{ ...line, left: -330, top: 18, color: "#111", WebkitTextStroke: "2px rgba(255,255,255,0.6)" }}>{words}</div>
        <div style={{ ...line, left: 60, top: 18 + LINE }}>{words}</div>
      </div>
    ),
  });
}
