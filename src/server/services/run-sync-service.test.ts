import { beforeEach, describe, expect, it, vi } from "vitest";

import { createServiceHarness, HARNESS_ATHLETE_ID, HARNESS_NOW } from "@tests/fakes/service-harness";

import { StravaApiError } from "@/server/strava/strava-client";

import { createRunSyncService } from "./run-sync-service";

describe("createRunSyncService", () => {
  let harness: Awaited<ReturnType<typeof createServiceHarness>>;
  let service: ReturnType<typeof createRunSyncService>;

  beforeEach(async () => {
    harness = await createServiceHarness();
    service = createRunSyncService(harness);
  });

  it("imports only mappable runs and records the sync time", async () => {
    harness.strava.listActivities.mockResolvedValueOnce([
      harness.buildOwnedActivity({ id: "1" }),
      harness.buildOwnedActivity({ id: "2", sport_type: "Ride" }),
      harness.buildOwnedActivity({ id: "3", sport_type: "TrailRun" }),
    ]);

    await expect(service.syncRuns(harness.user.id)).resolves.toEqual({ syncedRuns: 2, continues: false });

    expect([...harness.activityRows.keys()]).toEqual(["1", "3"]);
    expect((await harness.accounts.findByAthleteId(HARNESS_ATHLETE_ID))?.lastSyncedAt).toEqual(HARNESS_NOW);
  });

  it("returns after the first Strava page on first import so the client can show traces immediately", async () => {
    const fullPage = Array.from({ length: 200 }, (_, index) => harness.buildOwnedActivity({ id: String(index + 1) }));
    harness.strava.listActivities
      .mockResolvedValueOnce(fullPage)
      .mockResolvedValueOnce([harness.buildOwnedActivity({ id: "999" })]);

    await expect(service.syncRuns(harness.user.id)).resolves.toEqual({ syncedRuns: 200, continues: true });

    expect(harness.strava.listActivities).toHaveBeenCalledTimes(1);
    expect(harness.strava.listActivities).toHaveBeenCalledWith("access", {
      afterEpochSeconds: undefined,
      page: 1,
      perPage: 200,
    });
    expect((await harness.accounts.findByAthleteId(HARNESS_ATHLETE_ID))?.lastSyncedAt).toBeNull();
    expect((await harness.accounts.findByAthleteId(HARNESS_ATHLETE_ID))?.historySyncPage).toBe(2);
    expect((await harness.users.findById(harness.user.id))?.analysisNotifyPending).toBe(true);

    await expect(service.syncRuns(harness.user.id)).resolves.toEqual({ syncedRuns: 1, continues: false });
    expect(harness.strava.listActivities.mock.calls[1]![1].page).toBe(2);
    expect((await harness.accounts.findByAthleteId(HARNESS_ATHLETE_ID))?.lastSyncedAt).toEqual(HARNESS_NOW);
    expect((await harness.accounts.findByAthleteId(HARNESS_ATHLETE_ID))?.historySyncPage).toBeNull();
  });

  it("takes several pages per hop once the first page is in", async () => {
    const fullPage = (from: number) =>
      Array.from({ length: 200 }, (_, index) => harness.buildOwnedActivity({ id: String(from + index) }));
    for (let page = 0; page < 7; page++) harness.strava.listActivities.mockResolvedValueOnce(fullPage(page * 200 + 1));

    await service.syncRuns(harness.user.id);
    await expect(service.syncRuns(harness.user.id)).resolves.toEqual({ syncedRuns: 1000, continues: true });

    expect(harness.strava.listActivities.mock.calls.map(([, options]) => options.page)).toEqual([1, 2, 3, 4, 5, 6]);
    expect((await harness.accounts.findByAthleteId(HARNESS_ATHLETE_ID))?.historySyncPage).toBe(7);
  });

  it("re-scans a one-week window before the previous sync", async () => {
    const lastSyncedAt = new Date("2026-09-10T00:00:00Z");
    await harness.accounts.markSynced(HARNESS_ATHLETE_ID, lastSyncedAt);

    await service.syncRuns(harness.user.id);

    const sevenDaysInSeconds = 7 * 24 * 60 * 60;
    expect(harness.strava.listActivities.mock.calls[0]![1].afterEpochSeconds).toBe(
      lastSyncedAt.getTime() / 1000 - sevenDaysInSeconds,
    );
  });

  it("does not mark the account as synced when Strava fails", async () => {
    harness.strava.listActivities.mockRejectedValueOnce(new Error("network down"));

    await expect(service.syncRuns(harness.user.id)).rejects.toThrow("network down");
    expect((await harness.accounts.findByAthleteId(HARNESS_ATHLETE_ID))?.lastSyncedAt).toBeNull();
  });

  it("records that Strava withholds activity access, and clears it once a sync succeeds", async () => {
    const missingAccess = new StravaApiError(401, "Authorization Error", [
      { resource: "AccessToken", field: "activity:read_permission", code: "missing" },
    ]);
    harness.strava.listActivities.mockRejectedValueOnce(missingAccess);

    await expect(service.syncRuns(harness.user.id)).rejects.toBe(missingAccess);
    expect((await harness.accounts.findByAthleteId(HARNESS_ATHLETE_ID))?.activityAccessDeniedAt).toEqual(HARNESS_NOW);

    await service.syncRuns(harness.user.id);
    expect((await harness.accounts.findByAthleteId(HARNESS_ATHLETE_ID))?.activityAccessDeniedAt).toBeNull();
  });

  it("does not take an expired token for a refused activity access", async () => {
    harness.strava.listActivities.mockRejectedValueOnce(
      new StravaApiError(401, "Authorization Error", [{ resource: "Athlete", field: "access_token", code: "invalid" }]),
    );

    await expect(service.syncRuns(harness.user.id)).rejects.toThrow();
    expect((await harness.accounts.findByAthleteId(HARNESS_ATHLETE_ID))?.activityAccessDeniedAt).toBeNull();
  });

  it("matches imported runs against street coverage", async () => {
    harness.strava.listActivities.mockResolvedValueOnce([harness.buildOwnedActivity({ id: "1" })]);

    await service.syncRuns(harness.user.id);

    expect(harness.activityRows.get("1")?.coverageMatchedAt).toEqual(HARNESS_NOW);
  });

  it("does not fail the sync when coverage matching errors", async () => {
    harness.strava.listActivities.mockResolvedValueOnce([harness.buildOwnedActivity({ id: "1" })]);
    vi.spyOn(harness.coverage, "matchPendingActivities").mockRejectedValueOnce(new Error("postgis down"));
    vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(service.syncRuns(harness.user.id)).resolves.toEqual({ syncedRuns: 1, continues: false });
  });

  it("fails for users without a linked Strava account", async () => {
    await expect(service.syncRuns("unknown-user")).rejects.toThrow(/No Strava account/);
  });
});
