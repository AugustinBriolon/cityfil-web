import type { RunnerBadge, RunnerStats } from "@/server/db/schema";
import type { RunnerStatsRepository } from "@/server/repositories/runner-stats-repository";

export function createInMemoryRunnerStatsRepository(): RunnerStatsRepository & {
  stats: Map<string, RunnerStats>;
  badges: RunnerBadge[];
} {
  const stats = new Map<string, RunnerStats>();
  const badges: RunnerBadge[] = [];

  return {
    stats,
    badges,
    async upsertStats(row) {
      const createdAt = stats.get(row.userId)?.createdAt ?? new Date();
      stats.set(row.userId, { ...row, createdAt, updatedAt: new Date() });
    },
    async findStats(userId) {
      return stats.get(userId);
    },
    async listStats() {
      return [...stats.values()];
    },
    async insertBadgesIfAbsent(userId, badgeIds, unlockedAt) {
      for (const badgeId of badgeIds) {
        if (badges.some((row) => row.userId === userId && row.badgeId === badgeId)) continue;
        badges.push({ userId, badgeId, unlockedAt });
      }
    },
    async listBadges(userId) {
      return badges.filter((row) => row.userId === userId);
    },
  };
}
