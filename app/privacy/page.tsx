import type { Metadata } from "next";
import { LegalPageView } from "@/components/cms/pages/legal";
import { loadPrivacy } from "@/lib/cms/load";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const { content } = await loadPrivacy();
  return pageMetadata({
    title: content.header.title,
    description:
      "What personal data this website collects, why, and your rights.",
    path: "/privacy",
    homeImage: true,
  });
}

export default async function PrivacyPage() {
  const { content } = await loadPrivacy();
  return <LegalPageView content={content} />;
}
