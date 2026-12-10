import { createDatabase } from "../src/server/db/client";
import { createCoverageRepository } from "../src/server/repositories/coverage-repository";

const BATCH_SIZE = 50;

/**
 * Measures the street offset (ADR 0051) of every activity matched before the measure existed. It only writes the
 * `street_offset_meters` column: no match, run or coverage figure changes. Safe to run again.
 *
 * Usage: pnpm coverage:backfill-street-offsets
 */
async function main() {
  const connectionUrl = process.env.DATABASE_URL;
  if (!connectionUrl) throw new Error("DATABASE_URL is required");

  const database = createDatabase(connectionUrl);
  const coverage = createCoverageRepository(database);
  let batches = 0;
  for (let cursor: string | null = "0"; cursor !== null; batches++) {
    cursor = await coverage.backfillStreetOffsets(cursor, BATCH_SIZE);
    if (cursor !== null && batches % 5 === 4) console.log(`${(batches + 1) * BATCH_SIZE} activities measured`);
  }
  await database.$client.end();
  console.log("Street offsets measured");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
