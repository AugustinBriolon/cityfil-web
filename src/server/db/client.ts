import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import type { Sql } from "postgres";

import * as schema from "./schema";

export type Database = PostgresJsDatabase<typeof schema> & { $client: Sql };

/**
 * One pool per instance, shared by its concurrent requests under Fluid compute. Small, so a burst of instances
 * cannot take every server connection of Neon's pooler (it ran out on 2026-12-11, ADR 0055); idle connections
 * are closed quickly and a connection that cannot be opened fails in seconds instead of hanging a request.
 */
export const POOL_OPTIONS = { max: 5, idle_timeout: 20, connect_timeout: 10, max_lifetime: 30 * 60 } as const;

export function createDatabase(connectionUrl: string): Database {
  return drizzle({ connection: { url: connectionUrl, ...POOL_OPTIONS }, schema, casing: "snake_case" });
}
