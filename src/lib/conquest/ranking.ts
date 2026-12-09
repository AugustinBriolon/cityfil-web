export type RunnerCoverage = { userId: string; coveredMeters: number };

export type RankedRunner = { userId: string; rank: number; share: number };

export type RankingWindow<Ranked> = { top: Ranked[]; you: Ranked; total: number };

/** Highest score first; ties break on id so the order is stable between calls. */
export function rankDescending<Row extends { userId: string }>(
  rows: readonly Row[],
  score: (row: Row) => number,
): Array<Row & { rank: number }> {
  return [...rows]
    .sort((a, b) => score(b) - score(a) || a.userId.localeCompare(b.userId))
    .map((row, index) => ({ ...row, rank: index + 1 }));
}

/** The rows plus the viewer, who is always ranked: added with their own figures when they have no row yet. */
export function includeViewer<Row extends { userId: string }>(rows: readonly Row[], viewer: Row): readonly Row[] {
  return rows.some((row) => row.userId === viewer.userId) ? rows : [...rows, viewer];
}

/** The first `limit` ranked rows, the viewer's own row, and how many were ranked. The viewer must be ranked. */
export function windowAround<Ranked extends { userId: string }>(
  ranked: readonly Ranked[],
  viewerId: string,
  limit: number,
): RankingWindow<Ranked> {
  return {
    top: ranked.slice(0, limit),
    you: ranked.find((row) => row.userId === viewerId)!,
    total: ranked.length,
  };
}

/** Runners ordered by share of the city covered. */
export function rankRunners(runners: readonly RunnerCoverage[], totalMeters: number): RankedRunner[] {
  const shareOf = (coveredMeters: number) =>
    totalMeters > 0 ? Math.min(1, Math.max(0, coveredMeters / totalMeters)) : 0;
  return rankDescending(
    runners.map(({ userId, coveredMeters }) => ({ userId, share: shareOf(coveredMeters) })),
    (runner) => runner.share,
  );
}

/** The first `limit` runners of a city plus the viewer, ranked with their own coverage when they have no row. */
export function rankingWindow(
  runners: readonly RunnerCoverage[],
  viewer: RunnerCoverage,
  totalMeters: number,
  limit: number,
): RankingWindow<RankedRunner> {
  return windowAround(rankRunners(includeViewer(runners, viewer), totalMeters), viewer.userId, limit);
}
