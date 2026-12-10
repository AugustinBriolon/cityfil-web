/**
 * Whether a runner competes. `held` (under review) and `excluded` (confirmed) both leave every board, title and
 * "you were passed" push, exactly like a runner who opted out: their own map, figures and badges stay theirs. Set by
 * an admin only, and reversible (ADR 0047).
 */
export const RANKING_STATUSES = ["ranked", "held", "excluded"] as const;

export type RankingStatus = (typeof RANKING_STATUSES)[number];

export const DEFAULT_RANKING_STATUS: RankingStatus = "ranked";

export function parseRankingStatus(value: unknown): RankingStatus | null {
  return RANKING_STATUSES.find((status) => status === value) ?? null;
}
