import { AboutPageView } from "@/components/cms/pages/about";
import { loadAbout } from "@/lib/cms/load";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "About",
  description:
    "Ethan Olson, design engineer: ten years of design and full-stack development, his experience, skills and what he does away from the screen.",
  path: "/about",
});

export default async function AboutPage() {
  const { content } = await loadAbout();
  return <AboutPageView content={content} />;
}
