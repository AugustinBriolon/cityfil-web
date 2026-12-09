import { NextResponse } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { GET } from "./route";

const loadCityStreetMap = vi.fn();
const requireMobileUser = vi.fn();

vi.mock("@/server/cities/public-city-pages", () => ({
  loadCityStreetMap: (areaId: number) => loadCityStreetMap(areaId),
}));
vi.mock("@/server/mobile/request-auth", () => ({
  requireMobileUser: (request: Request) => requireMobileUser(request),
  isNextResponse: (value: unknown) => value instanceof NextResponse,
}));

const get = (areaId: string) =>
  GET(new Request(`https://cityfil.test/api/mobile/badges/conquest/${areaId}`), {
    params: Promise.resolve({ areaId }),
  });

describe("mobile Conquest badge drawing", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireMobileUser.mockResolvedValue({ id: "ada" });
  });

  it("refuses a request without a session", async () => {
    requireMobileUser.mockResolvedValue(NextResponse.json({ error: "missing_bearer_token" }, { status: 401 }));

    expect((await get("7")).status).toBe(401);
  });

  it("returns the city's street path and viewBox", async () => {
    loadCityStreetMap.mockResolvedValue({ path: "M 0 0 l 10 0", viewBox: "0 -10 10 10" });

    const response = await get("7");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ path: "M 0 0 l 10 0", viewBox: "0 -10 10 10" });
    expect(loadCityStreetMap).toHaveBeenCalledWith(7);
  });

  it("rejects a malformed area and answers 404 for a city with no streets", async () => {
    loadCityStreetMap.mockResolvedValue(null);

    expect((await get("abc")).status).toBe(400);
    expect((await get("-3")).status).toBe(400);
    expect((await get("7")).status).toBe(404);
  });
});
