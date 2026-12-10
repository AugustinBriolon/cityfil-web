-- Additive only: one nullable column, filled by `pnpm coverage:backfill-street-offsets`. No row is rewritten here.
ALTER TABLE "activities" ADD COLUMN IF NOT EXISTS "street_offset_meters" double precision;
