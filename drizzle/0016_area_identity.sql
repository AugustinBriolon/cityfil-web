-- Public identity of a city for its page (ADR 0037): a slug, its INSEE code and its country. Three new nullable
-- columns; nothing existing changes. Existing rows are filled by scripts/backfill-area-identity.ts.
ALTER TABLE "areas" ADD COLUMN IF NOT EXISTS "slug" text;--> statement-breakpoint
ALTER TABLE "areas" ADD COLUMN IF NOT EXISTS "insee_code" text;--> statement-breakpoint
ALTER TABLE "areas" ADD COLUMN IF NOT EXISTS "country_code" text;--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "areas_slug_unique" ON "areas" ("slug");
