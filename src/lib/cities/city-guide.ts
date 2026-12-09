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
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source.replace(/\r\n/g, "\n"));
  if (!match) throw new Error("the header between --- lines is missing");
  const header = new Map(
    match[1]!.split("\n").flatMap((line) => {
      const field = /^([a-z_]+):\s*(.+)$/.exec(line.trim());
      return field ? [[field[1]!, field[2]!.trim()] as const] : [];
    }),
  );
  const author = header.get("auteur");
  const updated = header.get("mis_a_jour");
  if (!author) throw new Error("auteur: is missing");
  if (!updated || !/^\d{4}-\d{2}-\d{2}$/.test(updated)) throw new Error("mis_a_jour: must be a date like 2026-12-09");

  const blocks = match[2]!
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim().replace(/\s*\n\s*/g, " "))
    .filter(Boolean)
    .map((chunk) =>
      chunk.startsWith("## ")
        ? { kind: "heading" as const, text: chunk.slice(3).trim() }
        : { kind: "paragraph" as const, text: chunk },
    );
  if (!blocks.some((block) => block.kind === "paragraph")) throw new Error("the guide has no text");
  return { author, updated, blocks };
}
