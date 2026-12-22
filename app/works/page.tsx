import { WorksPageView } from "@/components/cms/pages/works";
import { loadWorksPage, loadWorks } from "@/lib/cms/load";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Works",
  description:
    "Five projects by Ethan Olson: a logistics dashboard, healthcare booking, headless e-commerce, an editorial platform and fintech onboarding.",
  path: "/works",
});

export default async function WorksPage() {
  const [{ content }, { works }] = await Promise.all([loadWorksPage(), loadWorks()]);
  return <WorksPageView content={content} works={works} />;
}
