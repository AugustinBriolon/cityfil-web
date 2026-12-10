import { sql } from "drizzle-orm";

import type { Database } from "@/server/db/client";

/** No cap looks further back than a day: older uses are deleted as new ones come in. */
const KEEP_USES = sql`interval '2 days'`;

export type RecordedUse = {
  id: number;
  /** Uses of this action by this subject since `since`, this one included. */
  count: number;
  oldestAt: Date;
};

export type UsageRepository = {
  /**
   * Records first, counts second, in two statements: of several uses arriving together each one sees the
   * others, so they cannot all slip under a cap the way count-then-record lets them.
   */
  record: (subjectKey: string, action: string, at: Date, since: Date) => Promise<RecordedUse>;
  /** Takes back a refused use, so that retrying while capped does not push the cap further away. */
  forget: (id: number) => Promise<void>;
};

export function createUsageRepository(database: Database): UsageRepository {
  return {
    async record(subjectKey, action, at, since) {
      const [added] = await database.execute<{ id: number }>(sql`
        INSERT INTO usage_events (subject_key, action, occurred_at)
        VALUES (${subjectKey}, ${action}, ${at.toISOString()}::timestamptz)
        RETURNING id::int AS id
      `);
      const [window] = await database.execute<{ count: number; oldest_at: string }>(sql`
        SELECT count(*)::int AS count, min(occurred_at)::text AS oldest_at
        FROM usage_events
        WHERE subject_key = ${subjectKey} AND action = ${action}
          AND occurred_at >= ${since.toISOString()}::timestamptz
      `);
      await database.execute(sql`DELETE FROM usage_events WHERE occurred_at < now() - ${KEEP_USES}`);
      return { id: added!.id, count: window!.count, oldestAt: new Date(window!.oldest_at) };
    },

    async forget(id) {
      await database.execute(sql`DELETE FROM usage_events WHERE id = ${id}`);
    },
  };
}
