import { sql } from "drizzle-orm";

import { CHEAT_SIGNAL_LIMITS, type RunnerSignalCounts } from "@/lib/conquest/cheat-signals";
import type { Database } from "@/server/db/client";

/** A trip shorter than this between two runs is never judged: its speed is mostly rounding. */
const MIN_TRIP_KM = 20;

export type RunnerSignalRepository = {
  /**
   * What each runner with runs looks like to the cheat signals (ADR 0051).
   * shortcut: recomputed from every match and trace at each call, fine for the admin page at this size;
   * store the figures per runner once the admin page takes seconds to open.
   */
  list: () => Promise<RunnerSignalCounts[]>;
};

export function createRunnerSignalRepository(database: Database): RunnerSignalRepository {
  return {
    async list() {
      const rows = await database.execute<{
        user_id: string;
        tight_trace_runs: number;
        max_weekly_new_km: number;
        teleports: number;
      }>(sql`
        WITH first_cover AS (
          SELECT DISTINCT ON (activity.user_id, match.segment_id)
                 activity.user_id, match.segment_id, activity.start_date
          FROM activity_street_segments AS match
          JOIN activities AS activity ON activity.strava_activity_id = match.activity_id
          ORDER BY activity.user_id, match.segment_id, activity.start_date
        ),
        week AS (
          SELECT first_cover.user_id, sum(street.length_meters) / 1000 AS km
          FROM first_cover JOIN street_segments AS street ON street.id = first_cover.segment_id
          WHERE street.counts_for_coverage
          GROUP BY first_cover.user_id, date_trunc('week', first_cover.start_date)
        ),
        trace AS (
          SELECT user_id, start_date, start_date + make_interval(secs => moving_time_seconds) AS moved_until,
                 ST_LineFromEncodedPolyline(summary_polyline) AS path
          FROM activities WHERE summary_polyline <> ''
        ),
        trip AS (
          SELECT user_id,
                 ST_Distance(lag(ST_EndPoint(path)) OVER run::geography, ST_StartPoint(path)::geography) / 1000 AS km,
                 extract(epoch FROM start_date - lag(moved_until) OVER run) / 3600 AS hours
          FROM trace WINDOW run AS (PARTITION BY user_id ORDER BY start_date)
        )
        SELECT runner.user_id,
               runner.tight_trace_runs,
               coalesce((SELECT max(km) FROM week WHERE week.user_id = runner.user_id), 0)::float8 AS max_weekly_new_km,
               -- A second run started before the first could end is a trip at no time at all.
               (SELECT count(*) FROM trip
                WHERE trip.user_id = runner.user_id AND trip.km > ${MIN_TRIP_KM}
                  AND (trip.hours <= 0 OR trip.km / trip.hours > ${CHEAT_SIGNAL_LIMITS.teleportKmh}))::int AS teleports
        FROM (
          SELECT user_id,
                 count(*) FILTER (WHERE street_offset_meters < ${CHEAT_SIGNAL_LIMITS.tightTraceMeters})::int
                   AS tight_trace_runs
          FROM activities GROUP BY user_id
        ) AS runner
      `);
      return rows.map((row) => ({
        userId: row.user_id,
        tightTraceRuns: Number(row.tight_trace_runs),
        maxWeeklyNewKm: Number(row.max_weekly_new_km),
        teleports: Number(row.teleports),
      }));
    },
  };
}
