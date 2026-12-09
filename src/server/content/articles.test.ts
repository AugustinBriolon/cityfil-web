import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { parseArticle } from "@/lib/content/article";

import { ARTICLES_DIR, findArticle, listArticles } from "./articles";

const files = readdirSync(ARTICLES_DIR).filter((file) => file.endsWith(".md") && file !== "README.md");

describe("articles", () => {
  afterEach(() => {
    delete process.env.SHOW_DRAFTS;
  });

  it.each(files)("%s follows the article format", (file) => {
    expect(file).toMatch(/^(_modele|[a-z0-9-]+)\.md$/);
    expect(() => parseArticle(file, readFileSync(join(ARTICLES_DIR, file), "utf8"))).not.toThrow();
  });

  it("keeps drafts and the template off the site unless drafts are shown", async () => {
    const published = await listArticles();
    expect(published.every((article) => !article.draft)).toBe(true);
    expect(await findArticle("_modele")).toBeNull();

    process.env.SHOW_DRAFTS = "1";
    const all = await listArticles();
    expect(all.length).toBeGreaterThanOrEqual(published.length);
  });
});
