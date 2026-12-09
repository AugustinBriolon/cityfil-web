import { isLatinName } from "./city-slug";

/** Below this many named streets a page says too little to be worth a search result (ADR 0037). */
export const MIN_STREETS_TO_INDEX = 20;
/** Below this many runners a community figure could be one person's: never-run streets and rankings wait. */
export const MIN_RUNNERS_FOR_COMMUNITY_DETAIL = 5;
/** The run length behind "how many runs to finish the city". */
export const TYPICAL_RUN_METERS = 10_000;

type CityFigures = { streetLengthMeters: number; streetCount: number; runnerCount: number };

/**
 * Whether a city page may appear in search results, the hub and the sitemap: enough named streets, and a name
 * French readers can search for (the pages are in French; a Seoul neighbourhood is not what they look for).
 */
export function isCityIndexable(city: Pick<CityFigures, "streetCount"> & { name: string }): boolean {
  return city.streetCount >= MIN_STREETS_TO_INDEX && isLatinName(city.name);
}

/** Runs of {@link TYPICAL_RUN_METERS} that add up to the city's streets, rounded up. */
export function runsToFinish(streetLengthMeters: number): number {
  return Math.max(1, Math.ceil(streetLengthMeters / TYPICAL_RUN_METERS));
}

/** Share of the city its runners have run together; null while nobody runs there. */
export function communityShare(city: CityFigures, coveredMeters: number): number | null {
  if (city.runnerCount === 0 || city.streetLengthMeters <= 0) return null;
  return Math.min(1, Math.max(0, coveredMeters / city.streetLengthMeters));
}

/** Which street list a page may show: never-run streets only with enough runners, else the longest ones. */
export function streetListKind(city: Pick<CityFigures, "runnerCount">): "neverRun" | "longest" {
  return city.runnerCount >= MIN_RUNNERS_FOR_COMMUNITY_DETAIL ? "neverRun" : "longest";
}
