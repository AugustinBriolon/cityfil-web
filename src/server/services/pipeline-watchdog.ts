import type { PipelineHop } from "@/server/pipeline/pipeline-hop";
import type { CoverageRepository } from "@/server/repositories/coverage-repository";
import type { StravaAccountRepository } from "@/server/repositories/strava-account-repository";
import type { UserRepository } from "@/server/repositories/user-repository";

import type { CityImportQueueService } from "./city-import-queue-service";
import type { FullTraceService } from "./full-trace-service";

/** Runners picked up per tick; the next tick, 10 minutes later (ADR 0053), takes the following ones. */
export const MAX_RUNNERS_PER_TICK = 10;
/**
 * Full traces read per tick (ADRs 0052, 0053): a tick every 10 minutes makes 15 a quarter hour and at most 1,440 a
 * day, under Strava's read limits of 200 and 2,000 with room for sign-ins, syncs and webhooks.
 */
export const FULL_TRACES_PER_TICK = 10;

type ImportQueue = Pick<
  CityImportQueueService,
  "drain" | "hasWork" | "hasWorkForUser" | "hasImportSlot" | "reviveStalledForUser"
>;

/** One of this runner's cities waits for its streets and an import slot is free: nothing else will fill it. */
export async function importIsUndriven(queue: ImportQueue, userId: string): Promise<boolean> {
  if (await queue.reviveStalledForUser(userId)) return true;
  return (await queue.hasWorkForUser(userId)) && (await queue.hasImportSlot());
}

type Dependencies = {
  users: Pick<UserRepository, "listAnalysisPendingIds">;
  accounts: Pick<StravaAccountRepository, "findByUserId">;
  cityImportQueue: ImportQueue;
  runHop: (hop: PipelineHop) => Promise<void>;
  fullTraces: Pick<FullTraceService, "fetchMissing">;
  coverage: Pick<CoverageRepository, "matchPendingActivities">;
};

/**
 * Restarts background work whose chain of hops died (a timeout, a refused hop) while the app is closed:
 * every runner still waiting for their analysis gets a hop, a few runs imported from Strava's list get their full
 * trace, then the street queue is drained if a slot is free.
 */
export async function runPipelineWatchdog(
  { users, accounts, cityImportQueue, runHop, fullTraces, coverage }: Dependencies,
  shouldStop: () => boolean,
): Promise<void> {
  for (const userId of await users.listAnalysisPendingIds(MAX_RUNNERS_PER_TICK)) {
    const account = await accounts.findByUserId(userId);
    await runHop({ kind: account?.historySyncPage ? "history" : "cities", userId, hop: 0 });
  }
  // Best effort, like every coverage step: a Strava outage must not stop the street queue below.
  await fullTraces
    .fetchMissing(FULL_TRACES_PER_TICK)
    .then(({ fetched }) => (fetched > 0 ? coverage.matchPendingActivities() : 0))
    .catch((error: unknown) => console.error("Full traces failed", error));
  if ((await cityImportQueue.hasWork()) && (await cityImportQueue.hasImportSlot())) {
    await cityImportQueue.drain(shouldStop);
  }
}
