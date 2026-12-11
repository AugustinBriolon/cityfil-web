import type { ActivityRepository } from "@/server/repositories/activity-repository";
import type { StravaAccountRepository } from "@/server/repositories/strava-account-repository";
import { StravaApiError, type StravaClient } from "@/server/strava/strava-client";

import type { StravaTokenService } from "./strava-token-service";

export type FullTraceResult = {
  /** Runs whose details were read, with or without a trace in them. */
  fetched: number;
  /** Strava refused more requests: the rest waits for the next quarter-hour window. */
  rateLimited: boolean;
};

export type FullTraceService = {
  /**
   * Reads the details of up to `limit` runs imported from the activity list, which only carries the summary
   * trace, and keeps their full trace (ADR 0052). One Strava request per run.
   */
  fetchMissing: (limit: number, scope?: { userId: string }) => Promise<FullTraceResult>;
};

type Dependencies = {
  accounts: Pick<StravaAccountRepository, "findByUserId">;
  activities: Pick<ActivityRepository, "listWithoutFullTrace" | "setFullTrace">;
  strava: Pick<StravaClient, "getActivity">;
  tokens: Pick<StravaTokenService, "getValidAccessToken">;
};

function isRefused(error: unknown): boolean {
  return error instanceof StravaApiError && (error.isNotFound || [400, 401, 403].includes(error.status));
}

export function createFullTraceService({ accounts, activities, strava, tokens }: Dependencies): FullTraceService {
  return {
    async fetchMissing(limit, scope) {
      const accessTokens = new Map<string, string | null>();
      async function accessTokenOf(userId: string) {
        if (!accessTokens.has(userId)) {
          const account = await accounts.findByUserId(userId);
          // Strava refusing the refresh means the access is gone: those runs keep their summary and leave the queue.
          // Any other failure (Strava down) stops this call, so no run is given up for nothing.
          const token = account
            ? await tokens.getValidAccessToken(account).catch((error: unknown) => {
                if (isRefused(error)) return null;
                throw error;
              })
            : null;
          accessTokens.set(userId, token);
        }
        return accessTokens.get(userId) ?? null;
      }

      let fetched = 0;
      for (const run of await activities.listWithoutFullTrace(limit, scope)) {
        const accessToken = await accessTokenOf(run.userId);
        if (!accessToken) {
          await activities.setFullTrace(run.id, "");
          continue;
        }
        try {
          const activity = await strava.getActivity(accessToken, run.id);
          await activities.setFullTrace(run.id, activity.map.polyline ?? "");
          fetched++;
        } catch (error) {
          if (error instanceof StravaApiError && error.isRateLimited) return { fetched, rateLimited: true };
          // Deleted or no longer readable on Strava: nothing to fetch, and asking again would waste the quota.
          if (isRefused(error)) await activities.setFullTrace(run.id, "");
          else console.error(`Full trace of activity ${run.id} failed`, error);
        }
      }
      return { fetched, rateLimited: false };
    },
  };
}
