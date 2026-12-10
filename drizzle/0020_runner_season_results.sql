-- Past months of the season board, frozen when the month ends. One new table; nothing existing changes. Derived from
-- coverage (scripts/freeze-season.ts rebuilds a month), so it can be dropped without losing runner data.
CREATE TABLE IF NOT EXISTS "runner_season_results" (
	"season_id" text NOT NULL,
	"user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE cascade,
	"meters" double precision NOT NULL,
	"frozen_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "runner_season_results_season_id_user_id_pk" PRIMARY KEY("season_id","user_id")
);
