import { sql } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { createPipelineLeaseRepository } from "@/server/repositories/pipeline-lease-repository";
import { createStravaAccountRepository } from "@/server/repositories/strava-account-repository";

import { createTestDatabase } from "./test-database";

const testDatabase = createTestDatabase();
const leases = createPipelineLeaseRepository(testDatabase.database);
const accounts = createStravaAccountRepository(testDatabase.database);

beforeEach(() => testDatabase.reset());
afterAll(() => testDatabase.close());

async function runner() {
  const user = await accounts.createWithUser(
    { displayName: "Ada", avatarUrl: null },
    {
      athleteId: "71",
      accessTokenEncrypted: "encrypted-access",
      refreshTokenEncrypted: "encrypted-refresh",
      tokenExpiresAt: new Date("2026-09-16T18:00:00Z"),
    },
  );
  return user.id;
}

describe("pipeline leases (ADR 0055)", () => {
  it("lets exactly one of many simultaneous starts take the lease", async () => {
    const userId = await runner();

    const taken = await Promise.all(Array.from({ length: 8 }, () => leases.acquire(userId, "cities", 60_000)));

    expect(taken.filter(Boolean)).toHaveLength(1);
  });

  it("keeps history and cities chains apart and frees a lease on release", async () => {
    const userId = await runner();
    await leases.acquire(userId, "cities", 60_000);

    expect(await leases.acquire(userId, "history", 60_000)).toBe(true);
    await leases.release(userId, "cities");
    expect(await leases.acquire(userId, "cities", 60_000)).toBe(true);
  });

  it("hands an expired lease to the next start, and a renewal extends it", async () => {
    const userId = await runner();
    await leases.acquire(userId, "cities", 60_000);
    await testDatabase.database.execute(sql`UPDATE pipeline_leases SET expires_at = now() - interval '1 second'`);

    expect(await leases.acquire(userId, "cities", 60_000)).toBe(true);
    await leases.renew(userId, "cities", 60_000);
    expect(await leases.acquire(userId, "cities", 60_000)).toBe(false);
  });
});
