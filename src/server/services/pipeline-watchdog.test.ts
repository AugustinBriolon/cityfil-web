import { describe, expect, it, vi } from "vitest";

import type { PipelineHop } from "@/server/pipeline/pipeline-hop";

import { FULL_TRACES_PER_TICK, importIsUndriven, runPipelineWatchdog } from "./pipeline-watchdog";

function harness({
  pending = [] as string[],
  historyPage = null as number | null,
  hasWork = false,
  slotsFull = false,
  userWork = false,
  stalled = false,
  fetched = 0,
} = {}) {
  const cityImportQueue = {
    drain: vi.fn(async () => ({ imported: true, cityName: "Colombes", hasMore: false, claimed: 1 })),
    hasWork: vi.fn(async () => hasWork),
    hasWorkForUser: vi.fn(async () => userWork),
    hasImportSlot: vi.fn(async () => !slotsFull),
    reviveStalledForUser: vi.fn(async () => stalled),
  };
  const runHop = vi.fn(async (hop: PipelineHop) => void hop);
  const dependencies = {
    users: { listAnalysisPendingIds: vi.fn(async () => pending) },
    accounts: { findByUserId: vi.fn(async () => ({ historySyncPage: historyPage }) as never) },
    cityImportQueue,
    runHop,
    fullTraces: { fetchMissing: vi.fn(async () => ({ fetched, rateLimited: false })) },
    coverage: { matchPendingActivities: vi.fn(async () => fetched) },
  };
  return { dependencies, cityImportQueue, runHop };
}

describe("runPipelineWatchdog", () => {
  it("reads a few full traces each tick and matches the runs that got one", async () => {
    const got = harness({ fetched: 2 });
    await runPipelineWatchdog(got.dependencies, () => false);
    expect(got.dependencies.fullTraces.fetchMissing).toHaveBeenCalledWith(FULL_TRACES_PER_TICK);
    expect(got.dependencies.coverage.matchPendingActivities).toHaveBeenCalledTimes(1);

    const none = harness();
    await runPipelineWatchdog(none.dependencies, () => false);
    expect(none.dependencies.coverage.matchPendingActivities).not.toHaveBeenCalled();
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

  it("leaves the queue alone when it is empty or every import slot is taken", async () => {
    const empty = harness();
    await runPipelineWatchdog(empty.dependencies, () => false);
    expect(empty.cityImportQueue.drain).not.toHaveBeenCalled();

    const busy = harness({ hasWork: true, slotsFull: true });
    await runPipelineWatchdog(busy.dependencies, () => false);
    expect(busy.cityImportQueue.drain).not.toHaveBeenCalled();
  });
});

describe("importIsUndriven", () => {
  it("is true for a stalled job, or a waiting one with an import slot free", async () => {
    expect(await importIsUndriven(harness({ stalled: true }).cityImportQueue, "a")).toBe(true);
    expect(await importIsUndriven(harness({ userWork: true }).cityImportQueue, "a")).toBe(true);
  });

  it("is false while an import runs or nothing waits", async () => {
    expect(await importIsUndriven(harness({ userWork: true, slotsFull: true }).cityImportQueue, "a")).toBe(false);
    expect(await importIsUndriven(harness().cityImportQueue, "a")).toBe(false);
  });
});
