import { shareImages } from "@/content/ui";
import { loadAbout } from "@/lib/cms/load";
import { ogImage, portrait } from "@/lib/og";

export { contentType, size } from "@/lib/og";
export const alt = shareImages.about;

// The portrait, coming out of the dark behind the header, with the line just under the chin
export default async function OpengraphImage() {
  const { content } = await loadAbout();
  return ogImage({
    header: content.header,
    behind: (
      <div style={{ position: "absolute", right: 0, top: 0, display: "flex", width: 700, height: 630 }}>
        <img src={await portrait()} alt="" width={680} height={680} style={{ position: "absolute", right: 0, top: -36 }} />
        <div style={{ position: "absolute", left: 0, top: 0, width: 700, height: 630, background: "linear-gradient(90deg, #111 0%, rgba(17,17,17,0.78) 35%, rgba(17,17,17,0) 75%)" }} />
        <div style={{ position: "absolute", left: 0, top: 0, width: 700, height: 630, background: "linear-gradient(0deg, #111 0%, rgba(17,17,17,0) 45%)" }} />
      </div>
    ),
  });
}
