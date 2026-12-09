import { describe, expect, it } from "vitest";

import { mobileSyncProgress, mobileSyncState } from "./sync-state";

const idle = { analysisNotifyPending: false };
const linked = (lastSyncedAt: Date | null, activityAccessDeniedAt: Date | null = null) => ({
  lastSyncedAt,
  activityAccessDeniedAt,
});

describe("mobileSyncState", () => {
  it("waits for the first Strava sync of a linked account", () => {
    expect(mobileSyncState(linked(null), idle, false).historyComplete).toBe(false);
    expect(mobileSyncState(linked(new Date()), idle, false).historyComplete).toBe(true);
  });

  it("says when Strava withholds the runner's activities", () => {
    expect(mobileSyncState(linked(null, new Date()), idle, false)).toMatchObject({
      historyComplete: false,
      activityAccessMissing: true,
    });
    expect(mobileSyncState(linked(null), idle, false).activityAccessMissing).toBe(false);
  });

  it("has no history to wait for without a Strava account", () => {
    expect(mobileSyncState(null, idle, false)).toEqual({
      historyComplete: true,
      analysisPending: false,
      activityAccessMissing: false,
    });
  });

  it("reports matching in progress from either the first analysis or a rematch", () => {
    expect(mobileSyncState(null, { analysisNotifyPending: true }, false).analysisPending).toBe(true);
    expect(mobileSyncState(null, idle, true).analysisPending).toBe(true);
  });
});

describe("mobileSyncProgress", () => {
  it("names the most advanced unfinished city and counts the others as queued", () => {
    const progress = mobileSyncProgress(142, [
      { name: "Lyon", status: "ready", importProgress: null },
      { name: "Paris", status: "pending", importProgress: 0.6 },
      { name: "Nantes", status: "pending", importProgress: 0.1 },
      { name: "Lille", status: "pending", importProgress: null },
    ]);
    expect(progress).toEqual({
      runsImported: 142,
      citiesReady: 1,
      citiesQueued: 2,
      importingCity: { name: "Paris", progress: 0.6 },
    });
  });

  it("has no importing city before any cell exists", () => {
    const progress = mobileSyncProgress(0, [{ name: "Lille", status: "pending", importProgress: null }]);
    expect(progress).toEqual({ runsImported: 0, citiesReady: 0, citiesQueued: 1, importingCity: null });
  });
});
