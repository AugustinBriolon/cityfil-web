import { bodyChunks, dateField, parseFrontMatter } from "@/lib/content/front-matter";
import { frenchSpacing } from "@/lib/typography/french-spacing";

/** A hand-written guide to running in one city (ADR 0039): who wrote it, when, and its text. */
export type CityGuide = {
  author: string;
  /** ISO date (YYYY-MM-DD) of the last update. */
  updated: string;
  blocks: Array<{ kind: "heading" | "paragraph"; text: string }>;
};

/**
 * Reads a guide file: a header between `---` lines with `auteur:` and `mis_a_jour:`, then paragraphs separated by
 * blank lines and `## ` subheadings. Only that much Markdown, so a guide reads the same in any editor and the page
 * never renders HTML from a file. Throws with the reason when the file breaks the format, so a bad guide fails the
 * test that checks every guide instead of reaching the site.
 */
export function parseCityGuide(source: string): CityGuide {
  const { header, body } = parseFrontMatter(source);
  const author = header.get("auteur");
  if (!author) throw new Error("auteur: is missing");
  const updated = dateField(header, "mis_a_jour");
  const blocks = bodyChunks(body).map((lines) => {
    const text = frenchSpacing(lines.join(" "));
    return text.startsWith("## ")
      ? { kind: "heading" as const, text: text.slice(3).trim() }
      : { kind: "paragraph" as const, text };
  });
  if (!blocks.some((block) => block.kind === "paragraph")) throw new Error("the guide has no text");
  return { author, updated, blocks };
}
