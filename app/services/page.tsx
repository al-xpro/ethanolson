import { ServicesPageView } from "@/components/cms/pages/services";
import { loadServices } from "@/lib/cms/load";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Services",
  description:
    "Product design, interactive front ends, back ends and APIs, and performance: what Ethan Olson offers, and how he works.",
  path: "/services",
});

export default async function ServicesPage() {
  const { content } = await loadServices();
  return <ServicesPageView content={content} />;
}
