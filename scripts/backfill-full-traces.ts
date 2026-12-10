import { createTokenCipher } from "../src/server/crypto/token-cipher";
import { createDatabase } from "../src/server/db/client";
import { createActivityRepository } from "../src/server/repositories/activity-repository";
import { createCoverageRepository } from "../src/server/repositories/coverage-repository";
import { createStravaAccountRepository } from "../src/server/repositories/strava-account-repository";
import { createFullTraceService } from "../src/server/services/full-trace-service";
import { createStravaTokenService } from "../src/server/services/strava-token-service";
import { createStravaClient } from "../src/server/strava/strava-client";

/** Under Strava's read limit of 200 requests per quarter hour, leaving room for sign-ins and webhooks. */
const BATCH_SIZE = 150;

/**
 * Fetches the full trace (ADR 0052) of runs imported from the activity list, one Strava request per run, then
 * matches them against streets again. It only adds: a run is matched on its summary and full traces together.
 * Stops at Strava's rate limit; run it again a quarter of an hour later to carry on.
 *
 * Usage: pnpm coverage:backfill-full-traces [--user-id=<uuid>]
 */
async function main() {
  const { DATABASE_URL, STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET, TOKEN_ENCRYPTION_KEY } = process.env;
  if (!DATABASE_URL || !STRAVA_CLIENT_ID || !STRAVA_CLIENT_SECRET || !TOKEN_ENCRYPTION_KEY) {
    throw new Error("DATABASE_URL, STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET and TOKEN_ENCRYPTION_KEY are required");
  }
  const userId = process.argv.find((arg) => arg.startsWith("--user-id="))?.slice("--user-id=".length);
  const scope = userId ? { userId } : undefined;

  const database = createDatabase(DATABASE_URL);
  const accounts = createStravaAccountRepository(database);
  const activities = createActivityRepository(database);
  const strava = createStravaClient({ clientId: STRAVA_CLIENT_ID, clientSecret: STRAVA_CLIENT_SECRET });
  const tokens = createStravaTokenService({
    accounts,
    strava,
    cipher: createTokenCipher(TOKEN_ENCRYPTION_KEY),
    now: () => new Date(),
  });
  const coverage = createCoverageRepository(database);
  try {
    const result = await createFullTraceService({ accounts, activities, strava, tokens }).fetchMissing(
      BATCH_SIZE,
      scope,
    );
    console.log(`${result.fetched} full trace(s) fetched${result.rateLimited ? ", stopped at the rate limit" : ""}`);
    while ((await coverage.matchPendingActivities(scope)) > 0);
    const left = (await activities.listWithoutFullTrace(1, scope)).length;
    console.log(left ? "More runs are waiting: run again in a quarter of an hour" : "Every run has its full trace");
  } finally {
    await database.$client.end();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
