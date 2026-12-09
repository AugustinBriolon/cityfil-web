import { asc, eq } from "drizzle-orm";

import type { Database } from "@/server/db/client";
import { runnerBadges, runnerStats, type RunnerBadge, type RunnerStats } from "@/server/db/schema";

export type RunnerStatsRow = Omit<RunnerStats, "createdAt" | "updatedAt">;

export type RunnerStatsRepository = {
  upsertStats: (row: RunnerStatsRow) => Promise<void>;
  findStats: (userId: string) => Promise<RunnerStats | undefined>;
  /** Every runner's row: the board sorts a few hundred rows in memory (ADR 0044). */
  listStats: () => Promise<RunnerStats[]>;
  /** Badges already held keep their first `unlockedAt`: a badge is earned once (ADR 0044). */
  insertBadgesIfAbsent: (userId: string, badgeIds: readonly string[], unlockedAt: Date) => Promise<void>;
  listBadges: (userId: string) => Promise<RunnerBadge[]>;
};

export function createRunnerStatsRepository(database: Database): RunnerStatsRepository {
  return {
    async upsertStats(row) {
      await database
        .insert(runnerStats)
        .values(row)
        .onConflictDoUpdate({ target: runnerStats.userId, set: { ...row, updatedAt: new Date() } });
    },
    async findStats(userId) {
      return database.query.runnerStats.findFirst({ where: eq(runnerStats.userId, userId) });
    },
    async listStats() {
      return database.select().from(runnerStats);
    },
    async insertBadgesIfAbsent(userId, badgeIds, unlockedAt) {
      if (badgeIds.length === 0) return;
      await database
        .insert(runnerBadges)
        .values(badgeIds.map((badgeId) => ({ userId, badgeId, unlockedAt })))
        .onConflictDoNothing({ target: [runnerBadges.userId, runnerBadges.badgeId] });
    },
    async listBadges(userId) {
      return database.query.runnerBadges.findMany({
        where: eq(runnerBadges.userId, userId),
        orderBy: [asc(runnerBadges.unlockedAt), asc(runnerBadges.badgeId)],
      });
    },
  };
}
