import Link from "next/link";

import { BackLink } from "@/components/app/back-link";
import { PROSE_BODY, PROSE_LINK, PROSE_MAIN } from "@/components/app/prose";
import { CityfilLogo } from "@/components/brand/cityfil-logo";
import type { Article } from "@/lib/content/article";
import { formatLongDate } from "@/lib/format";

import { articlePath, BLOG_PATH } from "./blog-paths";

/** Every article, newest first. Props only. */
export function BlogIndexPage({ articles }: { articles: Article[] }) {
  return (
    <main className={PROSE_MAIN}>
      <header className="flex items-center justify-between gap-4">
        <CityfilLogo className="text-base" />
        <BackLink href="/fr" label="Accueil" />
      </header>
      <div className="flex flex-col gap-3">
        <p className="eyebrow text-ember">Blog</p>
        <h1 className="text-4xl font-semibold tracking-tight text-balance">Courir en ville, rue par rue</h1>
        <p className={PROSE_BODY}>
          Méthodes, chiffres et idées pour sortir de sa boucle habituelle. Flux RSS :{" "}
          <a href={`${BLOG_PATH}/rss.xml`} className={PROSE_LINK}>
            {BLOG_PATH}/rss.xml
          </a>
        </p>
      </div>
      {articles.length === 0 ? (
        <p className={PROSE_BODY}>Premier article bientôt.</p>
      ) : (
        <ul className="flex flex-col gap-6">
          {articles.map((article) => (
            <li key={article.slug} className="flex flex-col gap-1">
              <Link href={articlePath(article.slug)} className={`${PROSE_LINK} text-lg font-semibold`}>
                {article.title}
              </Link>
              <p className={PROSE_BODY}>{article.description}</p>
              <p className="text-xs text-muted-foreground">{formatLongDate(article.published, "fr")}</p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
