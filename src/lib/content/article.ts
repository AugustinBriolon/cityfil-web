import { frenchSpacing } from "@/lib/typography/french-spacing";

import { bodyChunks, dateField, parseFrontMatter } from "./front-matter";

export type Inline = { kind: "text"; text: string } | { kind: "link"; text: string; href: string };

export type ArticleBlock =
  | { kind: "heading"; level: 2 | 3; text: string }
  | { kind: "paragraph"; inlines: Inline[] }
  | { kind: "list"; items: Inline[][] }
  | { kind: "table"; header: string[]; rows: string[][] };

/** A blog article (ADR 0040). `query` is the search it answers, kept for the editor and never shown. */
export type Article = {
  slug: string;
  title: string;
  description: string;
  author: string;
  published: string;
  updated: string;
  draft: boolean;
  query: string | null;
  blocks: ArticleBlock[];
};

const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;
/** A path of this site or an https address: no `javascript:` or other scheme can reach a page. */
const SAFE_HREF = /^(\/(?!\/)|https:\/\/)/;

/** "[text](href)" become links, everything else stays text; an unsafe address is an error, not a silent drop. */
export function parseInlines(text: string): Inline[] {
  const inlines: Inline[] = [];
  let last = 0;
  for (const match of text.matchAll(LINK)) {
    const [whole, label, href] = match;
    if (!SAFE_HREF.test(href!)) throw new Error(`link to "${href}" must start with / or https://`);
    if (match.index > last) inlines.push({ kind: "text", text: frenchSpacing(text.slice(last, match.index)) });
    inlines.push({ kind: "link", text: frenchSpacing(label!), href: href! });
    last = match.index + whole.length;
  }
  if (last < text.length) inlines.push({ kind: "text", text: frenchSpacing(text.slice(last)) });
  return inlines;
}

const tableCells = (line: string) =>
  line
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => frenchSpacing(cell.trim()));

function toBlock(lines: string[]): ArticleBlock {
  const first = lines[0]!;
  const heading = /^(#{2,3}) (.+)$/.exec(first);
  if (heading && lines.length === 1)
    return { kind: "heading", level: heading[1]!.length as 2 | 3, text: frenchSpacing(heading[2]!) };
  if (lines.every((line) => line.startsWith("- "))) {
    return { kind: "list", items: lines.map((line) => parseInlines(line.slice(2).trim())) };
  }
  if (lines.every((line) => line.startsWith("|"))) {
    if (lines.length < 3 || !/^\|[\s:|-]+\|?$/.test(lines[1]!))
      throw new Error("a table needs a header, a |---| line and rows");
    return { kind: "table", header: tableCells(first), rows: lines.slice(2).map(tableCells) };
  }
  return { kind: "paragraph", inlines: parseInlines(lines.join(" ")) };
}

/**
 * Reads an article file: a header (`titre`, `description`, `auteur`, `publie_le`, optional `mis_a_jour`,
 * `brouillon: oui`, `requete`), then paragraphs, `##`/`###` headings, `- ` lists, `|` tables and `[text](href)` links.
 * Nothing else is interpreted and the page renders text, never HTML from the file.
 */
export function parseArticle(slug: string, source: string): Article {
  const { header, body } = parseFrontMatter(source);
  const required = (key: string) => {
    const value = header.get(key);
    if (!value) throw new Error(`${key}: is missing`);
    return value;
  };
  const published = dateField(header, "publie_le");
  const blocks = bodyChunks(body).map(toBlock);
  if (!blocks.some((block) => block.kind === "paragraph")) throw new Error("the article has no text");
  return {
    slug,
    title: frenchSpacing(required("titre")),
    description: frenchSpacing(required("description")),
    author: required("auteur"),
    published,
    updated: header.has("mis_a_jour") ? dateField(header, "mis_a_jour") : published,
    draft: header.get("brouillon") === "oui",
    query: header.get("requete") ?? null,
    blocks,
  };
}
