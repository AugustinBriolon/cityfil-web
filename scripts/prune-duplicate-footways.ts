import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { sql } from "drizzle-orm";

import { createDatabase } from "../src/server/db/client";
import { createOverpassClient } from "../src/server/osm/overpass-client";
import { pruneConnectorWaysSql } from "../src/server/repositories/area-repository";

/** Overpass gives an IP two query slots (ADR 0033): a third worker would only wait. */
const WORKERS = 2;
const DRY_RUN = Symbol("dry run");
/**
 * Cities whose import started after this ran the filter of ADR 0042 (pushed 18:35 UTC, live a few minutes later):
 * they hold no sidewalks, and the bulk queue adds hundreds of them a day.
 */
const FILTER_LIVE_AT = "2026-12-09T19:00:00Z";
/** Failures in a row that mean Overpass refuses this machine for now: stop rather than fail every city left. */
const MAX_FAILURES_IN_A_ROW = 5;
/** Cities already pruned, so a run after an interruption asks Overpass only for the rest. */
const DONE_FILE = join(tmpdir(), "cityfil-pruned-footways.json");

type City = { osmRelationId: number; name: string; west: number; south: number; east: number; north: number };

/**
 * Removes the sidewalk and crossing connectors from cities imported before ADR 0042, without re-importing them:
 * one ids-only Overpass request per city, then one delete. Cities stay ready throughout and coverage figures do not
 * move (connectors never count). Safe to stop and run again.
 * Usage: pnpm osm:prune-duplicate-footways [--dry-run]
 */
async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const connectionUrl = process.env.DATABASE_URL;
  if (!connectionUrl) throw new Error("DATABASE_URL is not set");

  const database = createDatabase(connectionUrl);
  const overpass = createOverpassClient();
  try {
    // The box of a city's footway connectors: sidewalks and crossings are footways, and new imports hold none.
    const cities = await database.execute<City>(sql`
      SELECT areas.osm_relation_id::float8 AS "osmRelationId", areas.name,
             ST_XMin(box) AS west, ST_YMin(box) AS south, ST_XMax(box) AS east, ST_YMax(box) AS north
      FROM areas
      CROSS JOIN LATERAL (
        SELECT ST_Extent(path)::geometry AS box FROM street_segments
        WHERE area_id = areas.osm_relation_id AND counts_for_coverage = false AND highway = 'footway'
      ) AS connectors
      WHERE areas.street_length_meters > 0 AND areas.created_at < ${FILTER_LIVE_AT}::timestamptz AND box IS NOT NULL
      ORDER BY areas.created_at
    `);
    console.log(`${cities.length} cities with footway connectors${dryRun ? " (dry run: nothing is deleted)" : ""}`);

    const done = new Set<number>(
      existsSync(DONE_FILE) ? (JSON.parse(readFileSync(DONE_FILE, "utf8")) as number[]) : [],
    );
    const queue = cities.filter((city) => !done.has(city.osmRelationId));
    console.log(`${cities.length - queue.length} already pruned, ${queue.length} to go`);

    let removed = 0;
    let failed = 0;
    let failuresInARow = 0;
    async function worker() {
      for (let city = queue.shift(); city && failuresInARow < MAX_FAILURES_IN_A_ROW; city = queue.shift()) {
        try {
          const wayIds = await overpass.fetchDuplicateFootwayIds(city);
          const statement = pruneConnectorWaysSql(city.osmRelationId, wayIds);
          const segments = wayIds.length === 0 ? 0 : await deleteSegments(statement);
          removed += segments;
          failuresInARow = 0;
          if (!dryRun) {
            done.add(city.osmRelationId);
            writeFileSync(DONE_FILE, JSON.stringify([...done]));
          }
          console.log(`${city.name}: ${segments} segments from ${wayIds.length} sidewalk and crossing ways`);
        } catch (error) {
          failed += 1;
          failuresInARow += 1;
          console.error(`${city.name}: ${error instanceof Error ? error.message : String(error)} (run again later)`);
        }
      }
    }

    /** Deletes, or in a dry run deletes inside a transaction rolled back: the count comes from the same statement. */
    async function deleteSegments(statement: ReturnType<typeof pruneConnectorWaysSql>) {
      let count = 0;
      await database
        .transaction(async (transaction) => {
          count = (await transaction.execute(statement)).count;
          if (dryRun) throw DRY_RUN;
        })
        .catch((error: unknown) => {
          if (error !== DRY_RUN) throw error;
        });
      return count;
    }

    await Promise.all(Array.from({ length: WORKERS }, worker));
    if (failuresInARow >= MAX_FAILURES_IN_A_ROW)
      console.error("Overpass refuses every request: stopped, run again later");
    console.log(
      `Done: ${removed} segments ${dryRun ? "would go" : "removed"}, ${failed} failed, ${queue.length} not tried`,
    );
  } finally {
    await database.$client.end();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
