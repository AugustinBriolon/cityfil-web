import { and, asc, eq, sql } from "drizzle-orm";

import type { Database } from "@/server/db/client";
import { activities, type Activity, type NewActivity } from "@/server/db/schema";
import type { StravaId } from "@/server/strava/strava-types";

export type ActivityRepository = {
  listByUser: (userId: string) => Promise<Activity[]>;
  countForUser: (userId: string) => Promise<number>;
  upsertMany: (records: NewActivity[]) => Promise<void>;
  deleteForUser: (userId: string, stravaActivityId: StravaId) => Promise<void>;
};

export function createActivityRepository(database: Database): ActivityRepository {
  return {
    async listByUser(userId) {
      return database.query.activities.findMany({
        where: eq(activities.userId, userId),
        orderBy: asc(activities.startDate),
      });
    },
    async countForUser(userId) {
      return database.$count(activities, eq(activities.userId, userId));
    },
    async upsertMany(records) {
      if (records.length === 0) return;
      await database
        .insert(activities)
        .values(records)
        .onConflictDoUpdate({
          target: activities.stravaActivityId,
          set: {
            name: sql`excluded.name`,
            sportType: sql`excluded.sport_type`,
            startDate: sql`excluded.start_date`,
            distanceMeters: sql`excluded.distance_meters`,
            movingTimeSeconds: sql`excluded.moving_time_seconds`,
            elevationGainMeters: sql`excluded.elevation_gain_meters`,
            summaryPolyline: sql`excluded.summary_polyline`,
            // The list has no device name: a later page of history must not erase what the details gave.
            manual: sql`coalesce(excluded.manual, ${activities.manual})`,
            flagged: sql`coalesce(excluded.flagged, ${activities.flagged})`,
            externalId: sql`coalesce(excluded.external_id, ${activities.externalId})`,
            uploadId: sql`coalesce(excluded.upload_id, ${activities.uploadId})`,
            deviceName: sql`coalesce(excluded.device_name, ${activities.deviceName})`,
            // A changed trace (e.g. a cropped activity) must be matched against streets again; so must changed
            // figures, which decide whether the run earns streets at all (ADR 0048).
            coverageMatchedAt: sql`CASE WHEN ${activities.summaryPolyline} = excluded.summary_polyline AND ${activities.distanceMeters} = excluded.distance_meters AND ${activities.movingTimeSeconds} = excluded.moving_time_seconds THEN ${activities.coverageMatchedAt} END`,
            updatedAt: new Date(),
          },
          // Never let a payload move an activity to another user.
          setWhere: sql`${activities.userId} = excluded.user_id`,
        });
    },
    async deleteForUser(userId, stravaActivityId) {
      await database
        .delete(activities)
        .where(and(eq(activities.userId, userId), eq(activities.stravaActivityId, stravaActivityId)));
    },
  };
}
