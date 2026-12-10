import { USAGE_LIMITS } from "@/server/usage/usage-limiter";

/** What a runner reads when they asked for more syncs than the cap allows. */
export function manualSyncLimitMessage(retryAfterSeconds: number): string {
  const minutes = Math.max(1, Math.ceil(retryAfterSeconds / 60));
  return `Sync limit reached (${USAGE_LIMITS.manualSync.max} per 15 minutes). Try again in about ${minutes} minute${minutes === 1 ? "" : "s"}.`;
}
