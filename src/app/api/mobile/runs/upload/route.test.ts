// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { UsageDecision } from "@/server/usage/usage-limiter";

const uploadRun = vi.hoisted(() => vi.fn());
const consumeUsage = vi.hoisted(() => vi.fn<() => Promise<UsageDecision>>());

vi.mock("@/server/mobile/request-auth", () => ({
  requireMobileUser: async () => ({ id: "runner" }),
  isNextResponse: () => false,
}));
vi.mock("@/server/services/city-pipeline", () => ({ scheduleCityPipeline: vi.fn() }));
vi.mock("@/server/services", () => ({ getServices: () => ({ runUpload: { uploadRun }, consumeUsage }) }));

import { POST } from "./route";

function upload(body: unknown) {
  return new Request("https://cityfil.test/api/mobile/runs/upload", { method: "POST", body: JSON.stringify(body) });
}

const now = Date.now();
const run = {
  clientRunId: "run-abcd-12",
  name: "Cityfil",
  segments: [
    [
      { lat: 48.9, lng: 2.25, time: now - 60_000, altitude: 40 },
      { lat: 48.901, lng: 2.25, time: now, altitude: 40 },
    ],
  ],
};

describe("POST /api/mobile/runs/upload", () => {
  beforeEach(() => {
    uploadRun.mockReset().mockResolvedValue({ status: "processing", uploadId: 1 });
    consumeUsage.mockReset().mockResolvedValue({ ok: true });
  });

  it("sends a run to Strava while the runner is under the cap", async () => {
    const response = await POST(upload(run));

    expect(response.status).toBe(202);
    expect(consumeUsage).toHaveBeenCalledWith("runner", "runUpload");
    expect(uploadRun).toHaveBeenCalledOnce();
  });

  it("answers 429 with the wait, and sends nothing to Strava, past the cap", async () => {
    consumeUsage.mockResolvedValue({ ok: false, retryAfterSeconds: 3600 });

    const response = await POST(upload(run));

    // 429, not 400: the app keeps a run it is told to retry, and drops one it is told is unreadable.
    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("3600");
    expect(uploadRun).not.toHaveBeenCalled();
  });

  it("does not spend the runner's cap on a body it cannot read", async () => {
    const response = await POST(upload({ ...run, segments: [] }));

    expect(response.status).toBe(400);
    expect(consumeUsage).not.toHaveBeenCalled();
  });
});
