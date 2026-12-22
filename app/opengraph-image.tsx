import { shareImages } from "@/content/ui";
import { loadHome } from "@/lib/cms/load";
import { figure, ogImage } from "@/lib/og";

export { contentType, size } from "@/lib/og";
export const alt = shareImages.home;

// The hero: the title, the line crossing the 3D figure, and the figure with its lights on
export default async function OpengraphImage() {
  const { content } = await loadHome();
  return ogImage({
    header: content.hero.header,
    titleLines: content.hero.header.title.split(" "),
    behind: <img src={await figure()} alt="" height={600} style={{ position: "absolute", right: 14, top: 15 }} />,
  });
}
