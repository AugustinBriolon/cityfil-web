import "server-only";

import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

import { parseArticle, type Article } from "@/lib/content/article";

/** One `{slug}.md` per article (ADR 0040). Read at build time: the blog is static. */
export const ARTICLES_DIR = join(process.cwd(), "content/articles");

const ARTICLE_FILE = /^([a-z0-9-]+)\.md$/;

/** Drafts are left out unless SHOW_DRAFTS=1, set only where an editor previews them. */
const showDrafts = () => process.env.SHOW_DRAFTS === "1";

/** Every published article, newest first. */
export async function listArticles(): Promise<Article[]> {
  const files = (await readdir(ARTICLES_DIR)).flatMap((file) => {
    const slug = ARTICLE_FILE.exec(file)?.[1];
    return slug ? [slug] : [];
  });
  const articles = await Promise.all(
    files.map(async (slug) => parseArticle(slug, await readFile(join(ARTICLES_DIR, `${slug}.md`), "utf8"))),
  );
  return articles
    .filter((article) => showDrafts() || !article.draft)
    .sort((a, b) => b.published.localeCompare(a.published) || a.title.localeCompare(b.title, "fr"));
}

export async function findArticle(slug: string): Promise<Article | null> {
  return (await listArticles()).find((article) => article.slug === slug) ?? null;
}
