-- Ranking opt-out and the default board. Defaults keep today's behavior: everyone ranked, the full ranking first.
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "appear_in_rankings" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "ranking_scope" text DEFAULT 'everyone' NOT NULL;
