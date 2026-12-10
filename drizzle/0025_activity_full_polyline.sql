-- Additive only: one nullable column, filled by the Strava webhook and `pnpm coverage:backfill-full-traces`.
ALTER TABLE "activities" ADD COLUMN IF NOT EXISTS "full_polyline" text;
