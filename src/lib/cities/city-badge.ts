const escapeXml = (value: string) =>
  value.replace(
    /[<>&'"]/g,
    (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[char]!,
  );

/** Rough width of a 12 px sans-serif label, enough to size the badge without measuring text. */
const textWidth = (text: string) => Math.ceil(text.length * 7 + 20);

/**
 * A two-part badge ("Colombes | 36,5 % couru"), the shape README badges made familiar. Cityfil's name stays in the
 * left part so a badge pasted anywhere says where it comes from.
 */
export function cityBadgeSvg({ label, value }: { label: string; value: string }): string {
  const left = `Cityfil · ${label}`;
  const [leftWidth, rightWidth] = [textWidth(left), textWidth(value)];
  const width = leftWidth + rightWidth;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="24" role="img" aria-label="${escapeXml(`${left} : ${value}`)}">` +
    `<rect width="${width}" height="24" rx="6" fill="#0c0e18"/>` +
    `<rect x="${leftWidth}" width="${rightWidth}" height="24" rx="6" fill="#ff8a3d"/>` +
    `<rect x="${leftWidth}" width="6" height="24" fill="#ff8a3d"/>` +
    `<g font-family="Helvetica,Arial,sans-serif" font-size="12" text-anchor="middle">` +
    `<text x="${leftWidth / 2}" y="16" fill="#f5f3ee">${escapeXml(left)}</text>` +
    `<text x="${leftWidth + rightWidth / 2}" y="16" fill="#0c0e18" font-weight="bold">${escapeXml(value)}</text>` +
    `</g></svg>`
  );
}
