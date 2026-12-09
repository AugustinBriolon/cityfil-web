/** A content file split into its `key: value` header (between `---` lines) and its body. */
export function parseFrontMatter(source: string): { header: Map<string, string>; body: string } {
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source.replace(/\r\n/g, "\n"));
  if (!match) throw new Error("the header between --- lines is missing");
  const header = new Map(
    match[1]!.split("\n").flatMap((line) => {
      const field = /^([a-z_]+):\s*(.+)$/.exec(line.trim());
      return field ? [[field[1]!, field[2]!.trim()] as const] : [];
    }),
  );
  return { header, body: match[2]! };
}

/** The body's chunks: text separated by blank lines, each with its lines kept. */
export function bodyChunks(body: string): string[][] {
  return body
    .split(/\n\s*\n/)
    .map((chunk) =>
      chunk
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    )
    .filter((lines) => lines.length > 0);
}

/** A date header field, YYYY-MM-DD, or an error naming the field. */
export function dateField(header: Map<string, string>, key: string): string {
  const value = header.get(key);
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error(`${key}: must be a date like 2026-12-09`);
  return value;
}
