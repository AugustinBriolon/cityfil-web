/**
 * Where a runner's history stops looking like running (ADR 0051). Each limit sits well clear of what 1,495 real
 * activities showed on 2026-12-10, so none of them fires on an honest runner of that set:
 * - watches drift 3 to 6 m from the street on a runner's typical run, and no run of theirs was under 1 m;
 * - the most new street a real runner covered in a week was 41.3 km;
 * - the fastest trip between two runs was 135 km/h, and an airliner flies about 900.
 */
export const CHEAT_SIGNAL_LIMITS = { tightTraceMeters: 1, weeklyNewKm: 75, teleportKmh: 1000 } as const;

/** What the database counted for one runner; `describeCheatSignals` decides what is worth an admin's eye. */
export type RunnerSignalCounts = {
  userId: string;
  /** Runs whose trace sits closer to the street centre lines than a watch can record. */
  tightTraceRuns: number;
  /** Most kilometres of never-run street the runner covered in one calendar week. */
  maxWeeklyNewKm: number;
  /** Trips between two consecutive runs faster than anything a person can travel. */
  teleports: number;
};

/** One sentence per signal an admin should look at; empty for a history that looks like running. */
export function describeCheatSignals(counts: RunnerSignalCounts): string[] {
  const signals: string[] = [];
  if (counts.tightTraceRuns > 0) {
    signals.push(
      `${counts.tightTraceRuns} run${counts.tightTraceRuns === 1 ? "" : "s"} traced within ${CHEAT_SIGNAL_LIMITS.tightTraceMeters} m of the street centre line: drawn on a map, not recorded`,
    );
  }
  if (counts.maxWeeklyNewKm > CHEAT_SIGNAL_LIMITS.weeklyNewKm) {
    signals.push(
      `${Math.round(counts.maxWeeklyNewKm)} km of new streets in one week (flagged above ${CHEAT_SIGNAL_LIMITS.weeklyNewKm} km)`,
    );
  }
  if (counts.teleports > 0) {
    signals.push(
      `${counts.teleports} trip${counts.teleports === 1 ? "" : "s"} between two runs faster than ${CHEAT_SIGNAL_LIMITS.teleportKmh} km/h`,
    );
  }
  return signals;
}
