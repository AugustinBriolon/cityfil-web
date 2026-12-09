import { createDatabase } from "../src/server/db/client";
import { users } from "../src/server/db/schema";
import { createConquestRepository } from "../src/server/repositories/conquest-repository";
import { createCoverageRepository } from "../src/server/repositories/coverage-repository";
import { createRunnerStatsRepository } from "../src/server/repositories/runner-stats-repository";
import { createUserCityRepository } from "../src/server/repositories/user-city-repository";
import { createUserRepository } from "../src/server/repositories/user-repository";
import { createConquestService } from "../src/server/services/conquest-service";

/**
 * Fills `runner_stats` and `runner_badges` (ADR 0044) for every runner, through the same refresh the pipeline runs
 * after each match. Safe to run again: stats are replaced, badges already held keep their first unlock date.
 *
 * Usage:
 *   pnpm stats:backfill
 *   pnpm stats:backfill --user-id=<uuid>
 */
async function main() {
  const connectionUrl = process.env.DATABASE_URL;
  if (!connectionUrl) throw new Error("DATABASE_URL is required");

  const userArg = process.argv.find((arg) => arg.startsWith("--user-id="));
  const onlyUserId = userArg?.slice("--user-id=".length);
  if (userArg && !onlyUserId) throw new Error("Invalid --user-id value");

  const database = createDatabase(connectionUrl);
  const conquest = createConquestService({
    users: createUserRepository(database),
    userCities: createUserCityRepository(database),
    coverage: createCoverageRepository(database),
    conquests: createConquestRepository(database),
    runnerStats: createRunnerStatsRepository(database),
  });

  try {
    const userIds = onlyUserId ? [onlyUserId] : (await database.select({ id: users.id }).from(users)).map((u) => u.id);
    for (const [index, userId] of userIds.entries()) {
      await conquest.refreshForUser(userId);
      console.log(`Refreshed ${index + 1}/${userIds.length}`);
    }
    console.log("Done.");
  } finally {
    await database.$client.end();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
