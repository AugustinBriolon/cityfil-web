-- Routes a runner keeps to run later: planned on the web, run from the phone. A new table; nothing existing changes.
CREATE TABLE IF NOT EXISTS "saved_routes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"area_id" bigint NOT NULL,
	"city_name" text NOT NULL,
	"name" text NOT NULL,
	"path_meters" integer NOT NULL,
	"target_meters" integer NOT NULL,
	"share_gain" double precision NOT NULL,
	"loop" boolean NOT NULL,
	"schema_version" smallint DEFAULT 1 NOT NULL,
	"plan" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "saved_routes" ADD CONSTRAINT "saved_routes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "saved_routes_user_id_created_at_index" ON "saved_routes" USING btree ("user_id","created_at");
