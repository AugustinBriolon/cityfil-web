import { describe, expect, it, vi } from "vitest";

import { createInMemoryStreetReportRepository } from "@tests/fakes/in-memory-street-report-repository";

import { STREET_REPORT_PENDING_LIMIT } from "@/lib/streets/street-report";

import { createStreetReportService } from "./street-report-service";

const AREA = 1001;
const ways = Array.from({ length: STREET_REPORT_PENDING_LIMIT + 1 }, (_, index) => ({
  areaId: AREA,
  osmWayId: index + 1,
  name: `Street ${index + 1}`,
  lng: 2 + index / 1000,
  lat: 48,
}));
const tapOn = (index: number, comment?: string) => ({ areaId: AREA, lng: ways[index]!.lng, lat: 48, comment });

function setup() {
  const { reports, rows } = createInMemoryStreetReportRepository(ways);
  const coverage = {
    markActivitiesPendingInBox: vi.fn(async () => 1),
    matchPendingActivities: vi.fn(async () => 0),
  };
  return { service: createStreetReportService({ reports, coverage }), rows, coverage };
}

describe("StreetReportService", () => {
  it("reports the street under the tap, pending, with the comment", async () => {
    const { service, rows } = setup();

    const result = await service.report("ada", tapOn(0, "Closed gate"));

    expect(result).toEqual({
      status: "created",
      report: { id: "report-1", status: "pending", name: "Street 1", paths: [] },
    });
    expect(rows[0]).toMatchObject({ userId: "ada", areaId: AREA, osmWayId: 1, comment: "Closed gate" });
  });

  it("stores an empty comment as none", async () => {
    const { service, rows } = setup();
    await service.report("ada", tapOn(0, ""));
    expect(rows[0]!.comment).toBeNull();
  });

  it("finds no street away from every street", async () => {
    const { service } = setup();
    expect(await service.report("ada", { areaId: AREA, lng: 9, lat: 9 })).toEqual({ status: "street_not_found" });
  });

  it("refuses a second report by the same runner, even after a rejection", async () => {
    const { service } = setup();
    await service.report("ada", tapOn(0));
    expect(await service.report("ada", tapOn(0))).toEqual({ status: "already_reported" });

    await service.review("report-1", "rejected");
    expect(await service.report("ada", tapOn(0))).toEqual({ status: "already_reported" });
  });

  it("lets another runner report a pending street, but not an approved one", async () => {
    const { service } = setup();
    await service.report("ada", tapOn(0));
    expect((await service.report("bob", tapOn(0))).status).toBe("created");

    await service.review("report-1", "approved");
    expect(await service.report("cleo", tapOn(0))).toEqual({ status: "already_reported" });
  });

  it("stops at ten pending reports, and makes room once one is reviewed", async () => {
    const { service } = setup();
    for (let index = 0; index < STREET_REPORT_PENDING_LIMIT; index++) {
      expect((await service.report("ada", tapOn(index))).status).toBe("created");
    }
    expect(await service.report("ada", tapOn(STREET_REPORT_PENDING_LIMIT))).toEqual({ status: "too_many_reports" });

    await service.review("report-1", "approved");
    expect((await service.report("ada", tapOn(STREET_REPORT_PENDING_LIMIT))).status).toBe("created");
  });

  it("shows a runner their pending reports and everyone's approved ones", async () => {
    const { service } = setup();
    await service.report("ada", tapOn(0));
    await service.report("ada", tapOn(1));
    await service.report("ada", tapOn(2));
    await service.review("report-2", "approved");
    await service.review("report-3", "rejected");

    expect((await service.listForMap("ada", AREA)).map((report) => report.id)).toEqual(["report-1", "report-2"]);
    expect((await service.listForMap("bob", AREA)).map((report) => report.id)).toEqual(["report-2"]);
    expect((await service.listPending()).map((report) => report.id)).toEqual(["report-1"]);
  });

  it("rematches runs around a street only when it counts again", async () => {
    const { service, coverage } = setup();
    await service.report("ada", tapOn(0));

    expect(await service.review("report-1", "approved")).toBe(true);
    expect(coverage.markActivitiesPendingInBox).not.toHaveBeenCalled();

    await service.review("report-1", "rejected");
    expect(coverage.markActivitiesPendingInBox).toHaveBeenCalledWith(AREA, expect.any(Object));
    expect(coverage.matchPendingActivities).toHaveBeenCalled();
  });

  it("says so when the report does not exist", async () => {
    const { service } = setup();
    expect(await service.review("missing", "approved")).toBe(false);
  });
});
