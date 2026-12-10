-- Additive only: one new table and its two indexes. No existing table or row is touched.
CREATE TABLE IF NOT EXISTS "usage_events" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"subject_key" text NOT NULL,
	"action" text NOT NULL,
	"occurred_at" timestamp with time zone NOT NULL
);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "usage_events_occurred_at_index" ON "usage_events" USING btree ("occurred_at");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "usage_events_subject_key_action_occurred_at_index" ON "usage_events" USING btree ("subject_key","action","occurred_at");
