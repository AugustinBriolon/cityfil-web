import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { sql } from "drizzle-orm";

import {
  BULK_IMPORT_PRIORITY,
  BULK_IMPORTS_PER_DAY,
  estimateImport,
  selectCommunes,
} from "../src/lib/cities/bulk-import";
import { DEPARTMENT_CODES } from "../src/lib/cities/departments";
import { createDatabase } from "../src/server/db/client";
import { createOverpassClient, type Commune } from "../src/server/osm/overpass-client";
import { createCityImportQueueRepository } from "../src/server/repositories/city-import-queue-repository";

const GB = 1024 ** 3;
/** Public Overpass instances shed load for minutes at a time: wait longer each time before giving up. */
const DEPARTMENT_RETRY_WAITS_MS = [30_000, 60_000, 120_000, 240_000];

/**
 * Overseas départements (971 to 976) are left out: OSM models them as regions, not as the level-6 areas the query
 * reads, so it finds no commune there (about twenty communes of 20,000+ residents; to add with their own query).
 */
const MAINLAND_DEPARTMENT_CODES = DEPARTMENT_CODES.filter((code) => code.length === 2);

/** Départements already read, kept between runs: a failure halfway no longer means starting over. `--refresh` ignores it. */
const CACHE_FILE = join(tmpdir(), "cityfil-communes-cache.json");

function loadCache(): Record<string, Commune[]> {
  return process.argv.includes("--refresh") || !existsSync(CACHE_FILE)
    ? {}
    : (JSON.parse(readFileSync(CACHE_FILE, "utf8")) as Record<string, Commune[]>);
}

const wait = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));

/** One département, retried after growing waits; a département still failing stops the whole run, queueing nothing. */
async function fetchWithPatience<T>(fetch: () => Promise<T>, code: string): Promise<T> {
  for (const delay of [...DEPARTMENT_RETRY_WAITS_MS, null]) {
    try {
      return await fetch();
    } catch (error) {
      if (delay === null) throw error;
      console.log(`${code}: Overpass busy (${(error as Error).message}), retrying in ${delay / 1000} s`);
      await wait(delay);
    }
  }
  throw new Error("unreachable");
}

function option(name: string, fallback: number): number {
  const index = process.argv.indexOf(`--${name}`);
  const value = index >= 0 ? Number(process.argv[index + 1]) : fallback;
  if (!Number.isFinite(value) || value <= 0) throw new Error(`--${name} must be a positive number`);
  return value;
}

/**
 * Queues the street import of every French commune at or above a population, for their public pages (ADR 0041).
 * Prints the count and the storage it should add first; refuses when the database would pass --max-db-gb.
 * Runners' cities always import first, and the queue takes at most BULK_IMPORTS_PER_DAY of these a day.
 *
 * Usage: pnpm osm:enqueue-france-communes --min-population 20000 [--max-db-gb 2] [--dry-run] [--only 51,69,92] [--refresh]
 * (`--only` reads just those départements, to check a few; its counts are partial: never queue with it).
 */
async function main() {
  const minPopulation = option("min-population", 20_000);
  const maxDatabaseGb = option("max-db-gb", 2);
  const dryRun = process.argv.includes("--dry-run");
  const connectionUrl = process.env.DATABASE_URL;
  if (!connectionUrl) throw new Error("DATABASE_URL is not set");

  const overpass = createOverpassClient();
  const communes: Commune[] = [];
  const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1]!.split(",") : null;
  const cache = loadCache();
  for (const code of only ?? MAINLAND_DEPARTMENT_CODES) {
    if (cache[code]) {
      communes.push(...cache[code]);
      console.log(`${code}: ${cache[code].length} communes (from the cache)`);
      continue;
    }
    const found = await fetchWithPatience(async () => {
      const communes = await overpass.fetchCommunes(code);
      // Every département has communes: an empty answer is a busy instance or a wrong code, never a result.
      if (communes.length === 0) throw new Error("no commune returned");
      return communes;
    }, code);
    communes.push(...found);
    cache[code] = found;
    writeFileSync(CACHE_FILE, JSON.stringify(cache));
    console.log(`${code}: ${found.length} communes`);
    // Polite to the public Overpass instances between départements.
    await wait(2_000);
  }

  const database = createDatabase(connectionUrl);
  try {
    const imported = await database.execute<{ id: number }>(
      sql`SELECT osm_relation_id::float8 AS id FROM areas WHERE street_length_meters > 0`,
    );
    const selected = selectCommunes(communes, minPopulation, new Set(imported.map((row) => Number(row.id))));
    const estimate = estimateImport(selected);
    const [size] = await database.execute<{ bytes: number }>(
      sql`SELECT pg_database_size(current_database())::float8 AS bytes`,
    );
    const nowGb = Number(size?.bytes ?? 0) / GB;
    const afterGb = nowGb + estimate.bytes / GB;

    console.log(`\n${selected.length} communes of ${minPopulation.toLocaleString("fr-FR")}+ residents to import`);
    console.log(`≈ ${Math.round(estimate.streetKm).toLocaleString("fr-FR")} km of streets`);
    console.log(
      `Database: ${nowGb.toFixed(2)} GB now, ≈ ${afterGb.toFixed(2)} GB after (limit --max-db-gb ${maxDatabaseGb})`,
    );
    console.log(`At ${BULK_IMPORTS_PER_DAY} a day: about ${Math.ceil(selected.length / BULK_IMPORTS_PER_DAY)} days`);
    console.log(
      `Largest: ${selected
        .slice(0, 10)
        .map(({ name }) => name)
        .join(", ")}`,
    );

    if (afterGb > maxDatabaseGb) throw new Error("The database would pass --max-db-gb: nothing queued.");
    if (only && !dryRun) throw new Error("--only reads a few départements: use it with --dry-run.");
    if (dryRun) return console.log("\nDry run: nothing queued.");

    const queued = await createCityImportQueueRepository(database).enqueueMissing(
      selected.map(({ osmRelationId, name }) => ({ osmRelationId, name, priority: BULK_IMPORT_PRIORITY })),
    );
    console.log(`\n${queued} communes queued. The cron imports them in the background.`);
  } finally {
    await database.$client.end();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
