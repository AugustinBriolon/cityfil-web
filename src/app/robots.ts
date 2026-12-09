import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site-url";

/** Signed-in pages and the API: nothing there for a search engine. */
const PRIVATE_PATHS = ["/api/", "/admin", "/account", "/settings", "/login", "/globe", "/plan"];

/**
 * Answer engines named on purpose: a crawler obeys only the most specific group that names it, so each one
 * repeats the same rules. Being read by them is how Cityfil gets cited in AI answers.
 */
const ANSWER_ENGINE_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Perplexity-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "Google-Extended",
  "Applebot-Extended",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE_PATHS },
      { userAgent: ANSWER_ENGINE_CRAWLERS, allow: "/", disallow: PRIVATE_PATHS },
    ],
    sitemap: [`${SITE_URL}/sitemap.xml`, `${SITE_URL}/fr/courir/sitemap.xml`],
  };
}
