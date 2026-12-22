import { HomePage } from "@/components/cms/pages/home";
import { loadHome, loadWorks } from "@/lib/cms/load";
import { JsonLd } from "@/components/ui/JsonLd";
import { websiteSchema } from "@/lib/schema";

export default async function Home() {
  const [{ content }, { works }] = await Promise.all([loadHome(), loadWorks()]);
  return (
    <>
      <JsonLd data={websiteSchema()} />
      <HomePage content={content} works={works} />
    </>
  );
}
