import { notFoundMarkdown, pageMarkdown, pages } from "@/lib/llms";

// The Markdown twin of every page. next.config.ts rewrites /about.md here, /index.md for the
// home page, and any page requested with `Accept: text/markdown`.
export const dynamic = "force-static";
// New works published after the build get their Markdown on first request
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await pages()).map((page) => ({ path: page.path === "/" ? [] : page.path.slice(1).split("/") }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await params;
  const markdown = await pageMarkdown(`/${path.join("/")}`);
  return new Response(markdown ?? notFoundMarkdown(), {
    status: markdown ? 200 : 404,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      // The same address answers with HTML or Markdown: caches keep the two apart
      Vary: "Accept",
      // For agents, not search results: the HTML page is the one to index
      "X-Robots-Tag": "noindex",
    },
  });
}
