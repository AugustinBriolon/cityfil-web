import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site-url";

/** Every crawler, AI answer engines included, may read the public pages; signed-in pages and the API stay out. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/admin", "/account", "/settings", "/login"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
