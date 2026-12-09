import { sql } from "drizzle-orm";

import { createDatabase } from "../src/server/db/client";
import { createOverpassClient } from "../src/server/osm/overpass-client";
import { assignAreaIdentitySql } from "../src/server/repositories/area-repository";

/**
 * Gives every imported city without a slug its public identity (slug, INSEE code, country), read from its OSM
 * boundary. Writes only those three columns. Usage: pnpm areas:backfill-identity [--dry-run]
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
    for (const row of rows) {
      const boundary = await overpass.fetchBoundary(Number(row.osm_relation_id));
      const identity = { ...boundary, name: row.name };
      if (!dryRun) await database.execute(assignAreaIdentitySql(identity));
      const [stored] = dryRun
        ? [{ slug: "(not written)" }]
        : await database.execute<{ slug: string | null }>(
            sql`SELECT slug FROM areas WHERE osm_relation_id = ${identity.osmRelationId}`,
          );
      console.log(`${row.name}: ${stored?.slug} · INSEE ${identity.inseeCode ?? "-"} · ${identity.countryCode ?? "-"}`);
    }
  } finally {
    await database.$client.end();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
