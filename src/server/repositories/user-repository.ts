import { eq, inArray, ne, or } from "drizzle-orm";

import type { Database } from "@/server/db/client";
import type { RankingStatus } from "@/lib/conquest/ranking-status";
import { usageEvents, users, type User } from "@/server/db/schema";

export type UserRepository = {
  findById: (userId: string) => Promise<User | undefined>;
  findByIds: (userIds: readonly string[]) => Promise<User[]>;
  updateProfile: (userId: string, profile: Pick<User, "displayName" | "avatarUrl">) => Promise<void>;
  updateVisibility: (userId: string, profileVisibility: User["profileVisibility"]) => Promise<void>;
  updateRankingPreferences: (
    userId: string,
    preferences: Partial<Pick<User, "appearInRankings" | "rankingScope">>,
  ) => Promise<void>;
  /**
   * Runners left out of rankings: those who opted out and those an admin holds or excluded (ADR 0047). Few, so every
   * ranking reads them in one small query.
   */
  listHiddenFromRankingIds: () => Promise<Set<string>>;
  updateRankingStatus: (userId: string, rankingStatus: RankingStatus, changedAt: Date) => Promise<void>;
  /** Ends every mobile session issued before `at`; the runner signs in again to get a new one. */
  revokeSessions: (userId: string, at: Date) => Promise<void>;
  updatePushToken: (userId: string, expoPushToken: string | null) => Promise<void>;
  setAnalysisNotifyPending: (userId: string, pending: boolean) => Promise<void>;
  /** Runners whose first analysis has not been announced yet. */
  listAnalysisPendingIds: (limit: number) => Promise<string[]>;
  delete: (userId: string) => Promise<void>;
};

export function createUserRepository(database: Database): UserRepository {
  return {
    async findById(userId) {
      return database.query.users.findFirst({ where: eq(users.id, userId) });
    },
    async findByIds(userIds) {
      if (userIds.length === 0) return [];
      const unique = [...new Set(userIds)];
      return database.query.users.findMany({ where: inArray(users.id, unique) });
    },
    async updateProfile(userId, profile) {
      await database.update(users).set(profile).where(eq(users.id, userId));
    },
    async updateVisibility(userId, profileVisibility) {
      await database.update(users).set({ profileVisibility }).where(eq(users.id, userId));
    },
    async updateRankingPreferences(userId, preferences) {
      if (Object.keys(preferences).length === 0) return;
      await database.update(users).set(preferences).where(eq(users.id, userId));
    },
    async listHiddenFromRankingIds() {
      const rows = await database
        .select({ id: users.id })
        .from(users)
        .where(or(eq(users.appearInRankings, false), ne(users.rankingStatus, "ranked")));
      return new Set(rows.map((row) => row.id));
    },
    async updateRankingStatus(userId, rankingStatus, changedAt) {
      await database
        .update(users)
        .set({ rankingStatus, rankingStatusChangedAt: changedAt })
        .where(eq(users.id, userId));
    },
    async revokeSessions(userId, at) {
      await database.update(users).set({ sessionsValidFrom: at }).where(eq(users.id, userId));
    },
    async updatePushToken(userId, expoPushToken) {
      await database.update(users).set({ expoPushToken }).where(eq(users.id, userId));
    },
    async setAnalysisNotifyPending(userId, pending) {
      await database.update(users).set({ analysisNotifyPending: pending }).where(eq(users.id, userId));
    },
    async listAnalysisPendingIds(limit) {
      const rows = await database
        .select({ id: users.id })
        .from(users)
        .where(eq(users.analysisNotifyPending, true))
        .limit(limit);
      return rows.map((row) => row.id);
    },
    async delete(userId) {
      // usage_events keys a runner by id without a foreign key (it also holds signed-out keys): erase it with the user.
      await database.transaction(async (transaction) => {
        await transaction.delete(usageEvents).where(eq(usageEvents.subjectKey, userId));
        await transaction.delete(users).where(eq(users.id, userId));
      });
    },
  };
}
