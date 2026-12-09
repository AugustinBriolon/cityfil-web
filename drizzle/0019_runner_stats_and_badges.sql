-- Global board figures and badges (ADR 0044). Two new tables; nothing existing changes. Both are derived from coverage
-- and refilled by scripts/backfill-runner-stats.ts, so they can be dropped and rebuilt without losing runner data.
CREATE TABLE IF NOT EXISTS "runner_stats" (
	"user_id" uuid PRIMARY KEY NOT NULL REFERENCES "users"("id") ON DELETE cascade,
	"unique_meters" double precision NOT NULL,
	"communes_explored" integer NOT NULL,
	"cities_completed" integer NOT NULL,
	"season_id" text NOT NULL,
	"season_meters" double precision NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "runner_badges" (
	"user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE cascade,
	"badge_id" text NOT NULL,
	"unlocked_at" timestamp with time zone NOT NULL,
	CONSTRAINT "runner_badges_user_id_badge_id_pk" PRIMARY KEY("user_id","badge_id")
);
