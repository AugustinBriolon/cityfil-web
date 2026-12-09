/** "Saint-Ouen-sur-Seine" → "saint-ouen-sur-seine": lowercase ASCII words joined by hyphens. */
export function slugify(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[œŒ]/g, "oe")
    .replace(/[æÆ]/g, "ae")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** The département of a French commune from its INSEE code: "92025" → "92", "2A004" → "2A", "97411" → "974". */
export function departmentCode(inseeCode: string | null | undefined): string | null {
  if (!inseeCode || !/^(\d{5}|2[AB]\d{3})$/.test(inseeCode)) return null;
  return inseeCode.startsWith("97") ? inseeCode.slice(0, 3) : inseeCode.slice(0, 2);
}

/**
 * Slugs to try for a city, in order: its name alone, then with its département (two Saint-Denis), then with its
 * OSM id, which no other city shares. The first one free is kept for good: a city's address never changes.
 */
export function citySlugCandidates(city: { name: string; inseeCode?: string | null; osmRelationId: number }): string[] {
  const base = slugify(city.name) || "ville";
  const department = departmentCode(city.inseeCode);
  const candidates = [base, department ? `${base}-${department.toLowerCase()}` : null, `${base}-${city.osmRelationId}`];
  return [...new Set(candidates.filter((candidate): candidate is string => candidate !== null))];
}
