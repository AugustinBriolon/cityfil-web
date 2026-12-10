// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

import { signMobileSessionToken } from "./session-token";

const SECRET = "test-auth-secret-at-least-thirty-two-chars!!";
const findById = vi.hoisted(() => vi.fn());

vi.mock("@/server/env", () => ({ getServerEnv: () => ({ AUTH_SECRET: SECRET }) }));
vi.mock("@/server/services", () => ({ getServices: () => ({ users: { findById } }) }));

import { isNextResponse, requireMobileUser } from "./request-auth";

async function requestOf(userId: string) {
  const token = await signMobileSessionToken(userId, SECRET);
  return new Request("https://cityfil.test/api/mobile/me", { headers: { authorization: `Bearer ${token}` } });
}

describe("requireMobileUser", () => {
  beforeEach(() => findById.mockReset());

  it("lets a runner in with a session nobody revoked", async () => {
    findById.mockResolvedValue({ id: "runner", sessionsValidFrom: null });

    expect(await requireMobileUser(await requestOf("runner"))).toMatchObject({ id: "runner" });
  });

  it("answers 401 to a session issued before the runner was signed out everywhere", async () => {
    findById.mockResolvedValue({ id: "runner", sessionsValidFrom: new Date(Date.now() + 60_000) });

    const answer = await requireMobileUser(await requestOf("runner"));

    expect(isNextResponse(answer) && answer.status).toBe(401);
  });

  it("lets the runner back in with a session issued after the sign-out", async () => {
    findById.mockResolvedValue({ id: "runner", sessionsValidFrom: new Date(Date.now() - 60_000) });

    expect(await requireMobileUser(await requestOf("runner"))).toMatchObject({ id: "runner" });
  });
});
