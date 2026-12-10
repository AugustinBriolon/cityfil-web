import { sql } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { createUsageRepository } from "@/server/repositories/usage-repository";
import { createUsageLimiter, USAGE_LIMITS } from "@/server/usage/usage-limiter";

import { createTestDatabase } from "./test-database";

const testDatabase = createTestDatabase();
const usage = createUsageRepository(testDatabase.database);
const consume = createUsageLimiter({ usage, now: () => new Date(), report: () => {} });

beforeEach(() => testDatabase.reset());
afterAll(() => testDatabase.close());

describe("usage limits (ADR 0049)", () => {
  it("never lets more than the cap through, even when the uses arrive together", async () => {
    const { max } = USAGE_LIMITS.cityLink;

    const decisions = await Promise.all(Array.from({ length: max * 4 }, () => consume("runner", "cityLink")));

    expect(decisions.filter((decision) => decision.ok).length).toBeLessThanOrEqual(max);
    // Refused uses are taken back: only uses that went through stay counted.
    const [row] = await testDatabase.database.execute<{ kept: number }>(
      sql`SELECT count(*)::int AS kept FROM usage_events`,
    );
    expect(row?.kept).toBeLessThanOrEqual(max);
  });

  it("counts a window, a runner and an action apart, and drops uses older than two days", async () => {
    const now = new Date();
    const hourAgo = new Date(now.getTime() - 3_600_000);
    const longAgo = new Date(now.getTime() - 3 * 24 * 3_600_000);
    await usage.record("runner", "streets", longAgo, longAgo);
    await usage.record("runner", "streets", hourAgo, hourAgo);
    await usage.record("runner", "cityPlan", now, hourAgo);
    await usage.record("other", "streets", now, hourAgo);

    const use = await usage.record("runner", "streets", now, new Date(now.getTime() - 2 * 3_600_000));

    expect(use.count).toBe(2);
    expect(use.oldestAt).toEqual(hourAgo);
    const [row] = await testDatabase.database.execute<{ old: number }>(
      sql`SELECT count(*)::int AS old FROM usage_events WHERE occurred_at < now() - interval '2 days'`,
    );
    expect(row?.old).toBe(0);
  });
});
