import { includeViewer, rankDescending, windowAround, type RankingWindow } from "./ranking";

/** Street metres a runner has credited: all their cities (all-time board) or this month's new streets (season). */
export type RunnerMeters = { userId: string; meters: number };

export type RankedRunnerMeters = RunnerMeters & { rank: number };

/** One city's coverage for one runner, as the city percentages already compute it. */
export type CityMeters = { areaId: number; coveredMeters: number };

/** A commune counts as explored from this many credited metres: brushing its edge on the way past is not enough. */
export const EXPLORED_COMMUNE_MIN_METERS = 1_000;

/** Unique street metres across cities: a metre counts the same in a commune as in a capital (ADR 0044). */
export function uniqueStreetMeters(cities: readonly CityMeters[]): number {
  return cities.reduce((total, city) => total + Math.max(0, city.coveredMeters), 0);
}

export function exploredCommunes(cities: readonly CityMeters[]): number {
  return cities.filter((city) => city.coveredMeters >= EXPLORED_COMMUNE_MIN_METERS).length;
}

/** The global board: the first `limit` runners by metres plus the viewer, ranked at 0 m when they have no row. */
export function rankRunnersByMeters(
  runners: readonly RunnerMeters[],
  viewerId: string,
  limit: number,
): RankingWindow<RankedRunnerMeters> {
  const ranked = rankDescending(includeViewer(runners, { userId: viewerId, meters: 0 }), (runner) => runner.meters);
  return windowAround(ranked, viewerId, limit);
}
