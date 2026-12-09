import { articlePath, BLOG_PATH } from "@/components/blog/blog-paths";
import { SITE_URL } from "@/lib/site-url";
import { listArticles } from "@/server/content/articles";

export const dynamic = "force-static";

const escape = (value: string) =>
  value.replace(
    /[<>&'"]/g,
    (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[char]!,
  );

/** The blog as RSS 2.0, for feed readers and the aggregators answer engines read. */
export async function GET() {
  const articles = await listArticles();
  const items = articles
    .map((article) => {
      const url = `${SITE_URL}${articlePath(article.slug)}`;
      return `<item><title>${escape(article.title)}</title><link>${url}</link><guid>${url}</guid><description>${escape(article.description)}</description><pubDate>${new Date(`${article.published}T08:00:00Z`).toUTCString()}</pubDate></item>`;
    })
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Cityfil · Blog</title><link>${SITE_URL}${BLOG_PATH}</link><description>Courir en ville, rue par rue.</description><language>fr</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
