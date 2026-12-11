/**
 * Street length per resident, from the communes already imported (docs/audit/2026-11-data-audit.md): Colombes
 * 1.3 m, La Garenne-Colombes 1.1 m, Paris 0.7 m. Suburbs and small towns sit at the top of that range.
 */
export const STREET_METERS_PER_RESIDENT = 1.2;
/**
 * About 52 segments per street km at about 250 bytes each, indexes included (same audit), less the third that
 * sidewalks and crossings took before they were left out (ADR 0042: Colombes went from 8.3 to 5.5 kB of rows per km).
 */
export const BYTES_PER_STREET_KM = 8_600;
/** Below every runner's import (they start at 1): a commune imported for its page never delays a runner's city. */
export const BULK_IMPORT_PRIORITY = -1;
/**
 * Bulk imports a day at most, all imports counted: polite to the public Overpass instances (ADR 0041), and a quarter
 * of the earlier 200 to keep the import cron's compute down (ADR 0056).
 */
export const BULK_IMPORTS_PER_DAY = 50;

type Commune = { osmRelationId: number; name: string; population: number | null };

/** Communes at or above `minPopulation` that have no streets yet, largest first, each once. */
export function selectCommunes<C extends Commune>(
  communes: readonly C[],
  minPopulation: number,
  imported: ReadonlySet<number>,
): C[] {
  const unique = new Map<number, C>();
  for (const commune of communes) {
    if ((commune.population ?? 0) >= minPopulation && !imported.has(commune.osmRelationId)) {
      unique.set(commune.osmRelationId, commune);
    }
  }
  return [...unique.values()].sort(
    (a, b) => (b.population ?? 0) - (a.population ?? 0) || a.name.localeCompare(b.name, "fr"),
  );
}

/** What importing these communes would add: an estimate to check before writing, not a promise. */
export function estimateImport(communes: readonly Commune[]) {
  const residents = communes.reduce((sum, commune) => sum + (commune.population ?? 0), 0);
  const streetKm = (residents * STREET_METERS_PER_RESIDENT) / 1000;
  return { communes: communes.length, residents, streetKm, bytes: streetKm * BYTES_PER_STREET_KM };
}
