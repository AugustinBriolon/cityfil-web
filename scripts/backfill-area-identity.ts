import { sql } from "drizzle-orm";

import { createDatabase } from "../src/server/db/client";
import { createOverpassClient } from "../src/server/osm/overpass-client";
import { assignAreaIdentitySql } from "../src/server/repositories/area-repository";

/** Relations per Overpass request: tags and a centre each, so a batch stays small. */
const BATCH_SIZE = 100;

/**
 * Gives every imported city without a slug its public identity (slug, INSEE code, country), read from OSM tags.
 * Writes only those three columns; safe to stop and run again. Usage: pnpm areas:backfill-identity [--dry-run]
 */
async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const connectionUrl = process.env.DATABASE_URL;
  if (!connectionUrl) throw new Error("DATABASE_URL is not set");

  const database = createDatabase(connectionUrl);
  const overpass = createOverpassClient();
  try {
    const rows = await database.execute<{ osm_relation_id: number; name: string }>(
      sql`SELECT osm_relation_id::float8 AS osm_relation_id, name FROM areas WHERE slug IS NULL ORDER BY name`,
    );
    console.log(`${rows.length} cities without a slug${dryRun ? " (dry run: nothing is written)" : ""}`);
    const names = new Map(rows.map((row) => [Number(row.osm_relation_id), row.name]));
    const ids = [...names.keys()];
    for (let start = 0; start < ids.length; start += BATCH_SIZE) {
      const identities = await overpass.fetchIdentities(ids.slice(start, start + BATCH_SIZE));
      for (const identity of identities) {
        // Keep the name the city was imported with: it is the one the app shows.
        const city = { ...identity, name: names.get(identity.osmRelationId) ?? identity.name };
        if (!dryRun) await database.execute(assignAreaIdentitySql(city));
        console.log(`${city.name}: INSEE ${city.inseeCode ?? "-"} · ${city.countryCode ?? "-"}`);
      }
    }
    if (!dryRun) {
      const [left] = await database.execute<{ count: number }>(
        sql`SELECT count(*)::int AS count FROM areas WHERE slug IS NULL`,
      );
      console.log(`Done: ${left?.count ?? 0} cities still without a slug`);
    }
  } finally {
    await database.$client.end();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
