import { ContactPageView } from "@/components/cms/pages/contact";
import { loadContact } from "@/lib/cms/load";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Contact",
  description: "Tell Ethan Olson about your product: a short form, or an e-mail.",
  path: "/contact",
});

export default async function ContactPage() {
  const { content } = await loadContact();
  return <ContactPageView content={content} />;
}
