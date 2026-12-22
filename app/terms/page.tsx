import type { Metadata } from "next";
import { LegalPageView } from "@/components/cms/pages/legal";
import { loadTerms } from "@/lib/cms/load";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const { content } = await loadTerms();
  return pageMetadata({
    title: content.header.title,
    description: "The terms for using this website.",
    path: "/terms",
    homeImage: true,
  });
}

export default async function TermsPage() {
  const { content } = await loadTerms();
  return <LegalPageView content={content} />;
}
