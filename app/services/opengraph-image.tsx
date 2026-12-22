import { shareImages } from "@/content/ui";
import { loadServices } from "@/lib/cms/load";
import { MARGIN, ogImage, ruleTop } from "@/lib/og";

export { contentType, size } from "@/lib/og";
export const alt = shareImages.services;

const STEP = 72;
const DOT = 40;

// The page's timeline: filled down to the second step, which is the current one
export default async function OpengraphImage() {
  const { content } = await loadServices();
  const services = content.services.slice(0, 4);
  return ogImage({
    header: content.header,
    children: (
      <div style={{ position: "absolute", left: 640, right: MARGIN, top: ruleTop() + 34, display: "flex", flexDirection: "column" }}>
        <div style={{ position: "absolute", left: DOT / 2 - 1, top: DOT / 2, width: 2, height: STEP * (services.length - 1), background: "rgba(255,255,255,0.2)" }} />
        <div style={{ position: "absolute", left: DOT / 2 - 1, top: DOT / 2, width: 2, height: STEP * 1.5, background: "#fff" }} />
        {services.map((service, index) => (
          <div key={service.title} style={{ display: "flex", alignItems: "center", gap: 24, height: DOT, marginBottom: STEP - DOT }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: DOT,
                height: DOT,
                borderRadius: DOT,
                fontSize: 15,
                border: index < 2 ? "2px solid #fff" : "2px solid rgba(255,255,255,0.35)",
                background: index === 1 ? "#fff" : "#111",
                color: index === 1 ? "#111" : index === 0 ? "#fff" : "rgba(255,255,255,0.5)",
              }}
            >
              {String(index + 1).padStart(2, "0")}
            </div>
            <div style={{ fontSize: 28, color: index === 1 ? "#fff" : "rgba(255,255,255,0.5)" }}>{service.title}</div>
          </div>
        ))}
      </div>
    ),
  });
}
