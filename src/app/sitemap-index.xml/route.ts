import { SITE_URL } from "@/lib/site-url";

/** Every sitemap of the site, listed once: the one address to give search consoles and `robots.txt`. */
export const SITEMAPS = [`${SITE_URL}/sitemap.xml`, `${SITE_URL}/fr/courir/sitemap.xml`];

export const dynamic = "force-static";

export function GET() {
  const entries = SITEMAPS.map((url) => `<sitemap><loc>${url}</loc></sitemap>`).join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</sitemapindex>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
