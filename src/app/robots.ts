import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site-url";

/** Signed-in pages and the API: nothing there for a search engine. */
const PRIVATE_PATHS = ["/api/", "/admin", "/account", "/settings", "/login", "/globe", "/plan"];

/**
 * Answer engines named on purpose: a crawler obeys only the most specific group that names it, so each one
 * repeats the same rules. Being read by them is how Cityfil gets cited in AI answers.
 */
const ANSWER_ENGINE_CRAWLERS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Perplexity-User",
  "Claude-SearchBot",
  "Claude-User",
  "Google-Extended",
  "Applebot-Extended",
];

/**
 * Crawlers that only gather training data: they cite nothing, yet replanned a city loop on almost every visit
 * (ADR 0056). They still read the city pages, not the loops behind them.
 */
const TRAINING_CRAWLERS = ["GPTBot", "ClaudeBot", "CCBot", "Bytespider", "meta-externalagent"];
/** Every suggested loop: `/fr/courir/<city>/parcours-<n>-km` and its GPX and SVG traces. */
const ROUTE_PAGES = "/fr/courir/*/parcours-";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE_PATHS },
      { userAgent: ANSWER_ENGINE_CRAWLERS, allow: "/", disallow: PRIVATE_PATHS },
      { userAgent: TRAINING_CRAWLERS, allow: "/", disallow: [...PRIVATE_PATHS, ROUTE_PAGES] },
    ],
    sitemap: `${SITE_URL}/sitemap-index.xml`,
  };
}
