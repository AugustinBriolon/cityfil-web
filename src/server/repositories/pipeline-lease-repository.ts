import { sql } from "drizzle-orm";

import type { Database } from "@/server/db/client";

export type PipelineChain = "history" | "cities";

/** The one live chain of hops per runner and chain (ADR 0055). Times come from the database clock. */
export type PipelineLeaseRepository = {
  /** Takes the lease for `ttlMs` unless another chain holds one that has not expired. */
  acquire: (userId: string, chain: PipelineChain, ttlMs: number) => Promise<boolean>;
  /** Extends the lease for `ttlMs`, taking it when it is free: a later hop of a live chain never stops. */
  renew: (userId: string, chain: PipelineChain, ttlMs: number) => Promise<void>;
  release: (userId: string, chain: PipelineChain) => Promise<void>;
};

export function createPipelineLeaseRepository(database: Database): PipelineLeaseRepository {
  const expiry = (ttlMs: number) => sql`now() + make_interval(secs => ${ttlMs / 1000})`;
  return {
    async acquire(userId, chain, ttlMs) {
      const rows = await database.execute(sql`
        INSERT INTO pipeline_leases (user_id, chain, expires_at)
        VALUES (${userId}, ${chain}, ${expiry(ttlMs)})
        ON CONFLICT (user_id, chain) DO UPDATE SET expires_at = EXCLUDED.expires_at
        WHERE pipeline_leases.expires_at <= now()
        RETURNING 1
      `);
      return rows.length > 0;
    },
    async renew(userId, chain, ttlMs) {
      await database.execute(sql`
        INSERT INTO pipeline_leases (user_id, chain, expires_at)
        VALUES (${userId}, ${chain}, ${expiry(ttlMs)})
        ON CONFLICT (user_id, chain) DO UPDATE SET expires_at = EXCLUDED.expires_at
      `);
    },
    async release(userId, chain) {
      await database.execute(sql`DELETE FROM pipeline_leases WHERE user_id = ${userId} AND chain = ${chain}`);
    },
  };
}
