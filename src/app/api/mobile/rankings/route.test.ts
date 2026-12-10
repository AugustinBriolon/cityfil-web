import { NextResponse } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { GET } from "./route";

const runnerBoard = { getBoard: vi.fn() };
const requireMobileUser = vi.fn();

vi.mock("@/server/services", () => ({ getServices: () => ({ runnerBoard }) }));
vi.mock("@/server/mobile/request-auth", () => ({
  requireMobileUser: (request: Request) => requireMobileUser(request),
  isNextResponse: (value: unknown) => value instanceof NextResponse,
}));

const ENDPOINT = "https://cityfil.test/api/mobile/rankings";

describe("mobile global rankings", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireMobileUser.mockResolvedValue({ id: "ada" });
    runnerBoard.getBoard.mockResolvedValue({ entries: [] });
  });

  it("refuses a request without a session", async () => {
    requireMobileUser.mockResolvedValue(NextResponse.json({ error: "missing_bearer_token" }, { status: 401 }));

    expect((await GET(new Request(ENDPOINT))).status).toBe(401);
    expect(runnerBoard.getBoard).not.toHaveBeenCalled();
  });

  it("opens on this season's board for everyone, 50 lines", async () => {
    const response = await GET(new Request(ENDPOINT));

    expect(response.status).toBe(200);
    expect(runnerBoard.getBoard).toHaveBeenCalledWith("ada", "season", "everyone", 50, undefined);
  });

  it("takes the board, scope and limit asked for, and falls back on anything else", async () => {
    await GET(new Request(`${ENDPOINT}?board=alltime&scope=rivals&limit=500`));
    await GET(new Request(`${ENDPOINT}?board=forever&scope=friends&limit=abc`));

    expect(runnerBoard.getBoard.mock.calls).toEqual([
      ["ada", "alltime", "rivals", 100, undefined],
      ["ada", "season", "everyone", 50, undefined],
    ]);
  });

  it("passes on the past month asked for", async () => {
    await GET(new Request(`${ENDPOINT}?season=2026-11`));

    expect(runnerBoard.getBoard).toHaveBeenCalledWith("ada", "season", "everyone", 50, "2026-11");
  });
});
