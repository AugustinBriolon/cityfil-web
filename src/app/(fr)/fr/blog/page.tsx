import type { Metadata } from "next";

import { BLOG_PATH } from "@/components/blog/blog-paths";
import { BlogIndexPage } from "@/components/blog/blog-index-page";
import { listArticles } from "@/server/content/articles";

export const metadata: Metadata = {
  title: "Blog : courir en ville, rue par rue · Cityfil",
  description: "Méthodes, chiffres et idées pour courir toutes les rues de sa ville et sortir de sa boucle habituelle.",
  alternates: { canonical: BLOG_PATH, types: { "application/rss+xml": `${BLOG_PATH}/rss.xml` } },
};

export default async function BlogRoute() {
  return <BlogIndexPage articles={await listArticles()} />;
}
