-- Additive only: one nullable column. No row is rewritten; every existing session stays valid.
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "sessions_valid_from" timestamp with time zone;
