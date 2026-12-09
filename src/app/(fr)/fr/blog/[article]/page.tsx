import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ArticlePage } from "@/components/blog/article-page";
import { articlePath } from "@/components/blog/blog-paths";
import { findArticle, listArticles } from "@/server/content/articles";

// Articles are files: every page is built ahead, and any other address is a 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await listArticles()).map((article) => ({ article: article.slug }));
}

export async function generateMetadata({ params }: PageProps<"/fr/blog/[article]">): Promise<Metadata> {
  const article = await findArticle((await params).article);
  if (!article) return {};
  return {
    title: `${article.title} · Cityfil`,
    description: article.description,
    alternates: { canonical: articlePath(article.slug) },
    openGraph: {
      title: article.title,
      description: article.description,
      type: "article",
      locale: "fr_FR",
      publishedTime: article.published,
      modifiedTime: article.updated,
      authors: [article.author],
    },
  };
}

export default async function ArticleRoute({ params }: PageProps<"/fr/blog/[article]">) {
  const article = await findArticle((await params).article);
  if (!article) notFound();
  return <ArticlePage article={article} />;
}
