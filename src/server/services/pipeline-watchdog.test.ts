import { describe, expect, it, vi } from "vitest";

import type { PipelineHop } from "@/server/pipeline/pipeline-hop";

import { FULL_TRACES_PER_TICK, runPipelineWatchdog } from "./pipeline-watchdog";

function harness({
  pending = [] as string[],
  historyPage = null as number | null,
  hasWork = false,
  slotsFull = false,
  runners = [] as string[],
} = {}) {
  const cityImportQueue = {
    drain: vi.fn(async () => ({ imported: true, cityName: "Colombes", hasMore: false, claimed: 1 })),
    hasWork: vi.fn(async () => hasWork),
    hasImportSlot: vi.fn(async () => !slotsFull),
    reviveStalled: vi.fn(async () => false),
  };
  const runHop = vi.fn(async (hop: PipelineHop) => void hop);
  const dependencies = {
    users: { listAnalysisPendingIds: vi.fn(async () => pending) },
    accounts: { findByUserId: vi.fn(async () => ({ historySyncPage: historyPage }) as never) },
    cityImportQueue,
    runHop,
    fullTraces: { fetchMissing: vi.fn(async () => ({ fetched: runners.length, runners, rateLimited: false })) },
    coverage: { matchPendingActivities: vi.fn(async () => runners.length) },
    conquest: { refreshForUser: vi.fn(async () => ({ newBadges: [] })) },
  };
  return { dependencies, cityImportQueue, runHop };
}

describe("runPipelineWatchdog", () => {
  it("reads a few full traces each tick, matches them and refreshes those runners' figures", async () => {
    const got = harness({ runners: ["a", "b"] });
    await runPipelineWatchdog(got.dependencies, () => false);
    expect(got.dependencies.fullTraces.fetchMissing).toHaveBeenCalledWith(FULL_TRACES_PER_TICK);
    expect(got.dependencies.coverage.matchPendingActivities).toHaveBeenCalledTimes(1);
    expect(got.dependencies.conquest.refreshForUser.mock.calls).toEqual([["a"], ["b"]]);

    const none = harness();
    await runPipelineWatchdog(none.dependencies, () => false);
    expect(none.dependencies.coverage.matchPendingActivities).not.toHaveBeenCalled();
    expect(none.dependencies.conquest.refreshForUser).not.toHaveBeenCalled();
  });

  it("still drains the street queue when Strava fails", async () => {
    const { dependencies, cityImportQueue } = harness({ hasWork: true });
    dependencies.fullTraces.fetchMissing.mockRejectedValue(new Error("Strava down"));
    vi.spyOn(console, "error").mockImplementation(() => {});

    await runPipelineWatchdog(dependencies, () => false);

    expect(cityImportQueue.drain).toHaveBeenCalledTimes(1);
  });

  it("gives every runner still waiting a cities hop and drains an idle queue", async () => {
    const { dependencies, cityImportQueue, runHop } = harness({ pending: ["a", "b"], hasWork: true });

    await runPipelineWatchdog(dependencies, () => false);

    expect(runHop.mock.calls.map(([hop]) => hop)).toEqual([
      { kind: "cities", userId: "a", hop: 0 },
      { kind: "cities", userId: "b", hop: 0 },
    ]);
    expect(cityImportQueue.drain).toHaveBeenCalledTimes(1);
  });

  it("resumes a history import left mid-way", async () => {
    const { dependencies, runHop } = harness({ pending: ["a"], historyPage: 3 });

    await runPipelineWatchdog(dependencies, () => false);

    expect(runHop).toHaveBeenCalledWith({ kind: "history", userId: "a", hop: 0 });
  });

  it("puts every runner's stalled imports back in line before draining", async () => {
    const { dependencies, cityImportQueue } = harness();

    await runPipelineWatchdog(dependencies, () => false);

    expect(cityImportQueue.reviveStalled).toHaveBeenCalledWith();
  });

  it("leaves the queue alone when it is empty or every import slot is taken", async () => {
    const empty = harness();
    await runPipelineWatchdog(empty.dependencies, () => false);
    expect(empty.cityImportQueue.drain).not.toHaveBeenCalled();

    const busy = harness({ hasWork: true, slotsFull: true });
    await runPipelineWatchdog(busy.dependencies, () => false);
    expect(busy.cityImportQueue.drain).not.toHaveBeenCalled();
  });
});
