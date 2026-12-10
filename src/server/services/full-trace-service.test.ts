import { beforeEach, describe, expect, it } from "vitest";

import { toActivityRecord } from "@/server/strava/run-activity";
import { StravaApiError } from "@/server/strava/strava-client";
import { createServiceHarness } from "@tests/fakes/service-harness";

import { createFullTraceService } from "./full-trace-service";

describe("full trace service", () => {
  let harness: Awaited<ReturnType<typeof createServiceHarness>>;
  let service: ReturnType<typeof createFullTraceService>;

  beforeEach(async () => {
    harness = await createServiceHarness();
    service = createFullTraceService(harness);
  });

  async function importFromList(id: string) {
    const listed = harness.buildOwnedActivity({ id, map: { summary_polyline: "summary" } });
    await harness.activities.upsertMany([toActivityRecord(listed, harness.user.id)]);
    harness.activityRows.get(id)!.coverageMatchedAt = harness.now();
    return listed;
  }

  it("keeps the full trace of a run imported from the list, and sends it back to matching", async () => {
    const listed = await importFromList("1");
    harness.strava.getActivity.mockResolvedValue({ ...listed, map: { summary_polyline: "summary", polyline: "full" } });

    expect(await service.fetchMissing(10)).toEqual({ fetched: 1, rateLimited: false });

    expect(harness.activityRows.get("1")).toMatchObject({ fullPolyline: "full", coverageMatchedAt: null });
    expect(await service.fetchMissing(10)).toEqual({ fetched: 0, rateLimited: false });
    expect(harness.strava.getActivity).toHaveBeenCalledTimes(1);
  });

  it("stops at Strava's rate limit and leaves the rest for later", async () => {
    await importFromList("1");
    await importFromList("2");
    harness.strava.getActivity.mockRejectedValue(new StravaApiError(429, "Rate Limit Exceeded"));

    expect(await service.fetchMissing(10)).toEqual({ fetched: 0, rateLimited: true });

    expect(harness.strava.getActivity).toHaveBeenCalledTimes(1);
    expect(harness.activityRows.get("1")!.fullPolyline).toBeNull();
  });

  it("does not ask again for a run deleted on Strava", async () => {
    await importFromList("1");

    await service.fetchMissing(10);

    expect(harness.activityRows.get("1")!.fullPolyline).toBe("");
    expect(await harness.activities.listWithoutFullTrace(10)).toEqual([]);
  });

  it("keeps the full trace when a later page of the list brings the run again", async () => {
    const listed = await importFromList("1");
    await harness.activities.setFullTrace("1", "full");
    harness.activityRows.get("1")!.coverageMatchedAt = harness.now();

    await harness.activities.upsertMany([toActivityRecord(listed, harness.user.id)]);

    expect(harness.activityRows.get("1")).toMatchObject({ fullPolyline: "full", coverageMatchedAt: harness.now() });
  });
});
