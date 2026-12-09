import { NextResponse } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { GET } from "./route";

const runnerBoard = { getProfile: vi.fn() };
const requireMobileUser = vi.fn();

vi.mock("@/server/services", () => ({ getServices: () => ({ runnerBoard }) }));
vi.mock("@/server/mobile/request-auth", () => ({
  requireMobileUser: (request: Request) => requireMobileUser(request),
  isNextResponse: (value: unknown) => value instanceof NextResponse,
}));

const GRACE = "0f8fad5b-d9cb-469f-a165-70867728950e";
const get = (profileId: string) =>
  GET(new Request(`https://cityfil.test/api/mobile/runners/${profileId}`), {
    params: Promise.resolve({ profileId }),
  });

describe("mobile runner profile", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireMobileUser.mockResolvedValue({ id: "ada" });
  });

  it("refuses a request without a session", async () => {
    requireMobileUser.mockResolvedValue(NextResponse.json({ error: "missing_bearer_token" }, { status: 401 }));

    expect((await get(GRACE)).status).toBe(401);
    expect(runnerBoard.getProfile).not.toHaveBeenCalled();
  });

  it("returns a profile the viewer may open", async () => {
    runnerBoard.getProfile.mockResolvedValue({ profileId: GRACE, displayName: "Grace" });

    const response = await get(GRACE);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ profileId: GRACE, displayName: "Grace" });
    expect(runnerBoard.getProfile).toHaveBeenCalledWith("ada", GRACE);
  });

  it("answers the same 404 for a hidden runner and for an id that is not one", async () => {
    runnerBoard.getProfile.mockResolvedValue(null);

    const hidden = await get(GRACE);
    const malformed = await get("not-a-uuid");

    expect([hidden.status, malformed.status]).toEqual([404, 404]);
    expect(await hidden.json()).toEqual(await malformed.json());
    expect(runnerBoard.getProfile).toHaveBeenCalledTimes(1);
  });
});
