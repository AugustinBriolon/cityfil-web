-- Additive only: five nullable columns on activities and two on users. No row is rewritten or removed; existing
-- activities keep NULL provenance and every existing runner stays "ranked".
ALTER TABLE "activities" ADD COLUMN IF NOT EXISTS "manual" boolean;--> statement-breakpoint
ALTER TABLE "activities" ADD COLUMN IF NOT EXISTS "flagged" boolean;--> statement-breakpoint
ALTER TABLE "activities" ADD COLUMN IF NOT EXISTS "external_id" text;--> statement-breakpoint
ALTER TABLE "activities" ADD COLUMN IF NOT EXISTS "upload_id" bigint;--> statement-breakpoint
ALTER TABLE "activities" ADD COLUMN IF NOT EXISTS "device_name" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "ranking_status" text DEFAULT 'ranked' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "ranking_status_changed_at" timestamp with time zone;
