import { shareImages } from "@/content/ui";
import { loadWorks, loadWorksPage } from "@/lib/cms/load";
import { cover, MARGIN, ogImage, ruleTop } from "@/lib/og";

export { contentType, size } from "@/lib/og";
export const alt = shareImages.works;

const ROW = 60;
// The work whose cover is in assets/og
const SHOWN = "mirelle-health";

// The list with one work pointed at: the others dim, and its cover leans in
export default async function OpengraphImage() {
  const [{ content }, { works }] = await Promise.all([loadWorksPage(), loadWorks()]);
  const rows = works.slice(0, 5);
  const shown = rows.findIndex((work) => work.slug === SHOWN);
  return ogImage({
    header: content.header,
    children: (
      <div style={{ position: "absolute", left: 640, right: 0, top: ruleTop() + 2, display: "flex", flexDirection: "column" }}>
        {rows.map((work, index) => (
          <div
            key={work.slug}
            style={{
              display: "flex",
              alignItems: "center",
              height: ROW,
              borderBottom: "1px solid rgba(255,255,255,0.2)",
              paddingRight: MARGIN,
              fontSize: 36,
              textTransform: "uppercase",
              color: shown === -1 || index === shown ? "#fff" : "rgba(255,255,255,0.35)",
            }}
          >
            {work.title}
          </div>
        ))}
        {shown !== -1 && (
          <img
            src={await cover()}
            alt=""
            width={288}
            height={180}
            style={{ position: "absolute", left: 230, top: ROW * (shown + 1) - 8, borderRadius: 18, border: "1px solid rgba(255,255,255,0.25)", transform: "rotate(-5deg)" }}
          />
        )}
      </div>
    ),
  });
}
