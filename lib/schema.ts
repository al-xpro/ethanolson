import { site } from "@/content/site";

// Structured data (schema.org). The only person described is the site's real author: Ethan
// Olson is fictional, and search engines would take a Person entity for him at its word.
const creator = {
  "@type": "Person",
  name: site.creator.name,
  url: site.creator.url,
  jobTitle: site.creator.jobTitle,
  description: site.creator.description,
  sameAs: site.creator.profiles,
};

export const websiteSchema = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: site.title,
  url: site.url,
  description: site.description,
  keywords: site.keywords,
  inLanguage: "en",
  creator,
});

export const workSchema = (work: { title: string; summary: string; category: string; year: number; slug: string }) => ({
  "@context": "https://schema.org",
  "@type": "CreativeWork",
  name: work.title,
  description: work.summary,
  genre: work.category,
  dateCreated: String(work.year),
  url: `${site.url}/works/${work.slug}`,
  creator,
});
