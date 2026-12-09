import { NextResponse } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { GET, POST } from "./route";

const streetReports = { report: vi.fn(), listForMap: vi.fn() };
const requireMobileUser = vi.fn();

vi.mock("@/server/services", () => ({ getServices: () => ({ streetReports }) }));
vi.mock("@/server/mobile/request-auth", () => ({
  requireMobileUser: (request: Request) => requireMobileUser(request),
  isNextResponse: (value: unknown) => value instanceof NextResponse,
}));

const ENDPOINT = "https://cityfil.test/api/mobile/streets/reports";
const view = { id: "r1", status: "pending", name: "Rue des Lilas", paths: [[[2.25, 48.92]]] };
const post = (body: unknown) =>
  POST(new Request(ENDPOINT, { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) }));

describe("mobile street reports", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireMobileUser.mockResolvedValue({ id: "ada" });
  });

  it("refuses a request without a session", async () => {
    requireMobileUser.mockResolvedValue(NextResponse.json({ error: "missing_bearer_token" }, { status: 401 }));

    expect((await post({ areaId: 1, lat: 48, lng: 2 })).status).toBe(401);
    expect((await GET(new Request(`${ENDPOINT}?areaId=1`))).status).toBe(401);
    expect(streetReports.report).not.toHaveBeenCalled();
  });

  it("creates a report with the comment trimmed", async () => {
    streetReports.report.mockResolvedValue({ status: "created", report: view });

    const response = await post({ areaId: 1001, lat: 48.92, lng: 2.25, comment: "  Closed gate " });

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ report: view });
    expect(streetReports.report).toHaveBeenCalledWith("ada", {
      areaId: 1001,
      lat: 48.92,
      lng: 2.25,
      comment: "Closed gate",
    });
  });

  it.each([
    ["street_not_found", 404],
    ["already_reported", 409],
    ["too_many_reports", 409],
  ])("answers %s with %i", async (status, code) => {
    streetReports.report.mockResolvedValue({ status });

    const response = await post({ areaId: 1001, lat: 48.92, lng: 2.25 });

    expect(response.status).toBe(code);
    expect(await response.json()).toEqual({ error: status });
  });

  it.each([
    ["not JSON", "{"],
    ["a fractional city", { areaId: 1.5, lat: 48, lng: 2 }],
    ["a latitude off the globe", { areaId: 1, lat: 91, lng: 2 }],
    ["a missing longitude", { areaId: 1, lat: 48 }],
    ["a comment over 280 characters", { areaId: 1, lat: 48, lng: 2, comment: "x".repeat(281) }],
  ])("rejects %s", async (_, body) => {
    const response = await post(body);

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "invalid_body" });
    expect(streetReports.report).not.toHaveBeenCalled();
  });

  it("lists the city's reports, never cached", async () => {
    streetReports.listForMap.mockResolvedValue([view]);

    const response = await GET(new Request(`${ENDPOINT}?areaId=1001`));

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.json()).toEqual({ reports: [view] });
    expect(streetReports.listForMap).toHaveBeenCalledWith("ada", 1001);
  });

  it.each(["", "?areaId=abc", "?areaId=1.5", "?areaId=0"])("rejects the list without a city (%s)", async (query) => {
    const response = await GET(new Request(`${ENDPOINT}${query}`));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "invalid_area_id" });
  });
});
