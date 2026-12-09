-- Streets a runner reports as unreachable, reviewed by the owner. A new table; nothing existing changes.
CREATE TABLE IF NOT EXISTS "street_reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"area_id" bigint NOT NULL,
	"osm_way_id" bigint NOT NULL,
	"street_name" text,
	"point" geometry(Point, 4326) NOT NULL,
	"comment" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"reviewed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "street_reports_user_id_area_id_osm_way_id_unique" UNIQUE("user_id","area_id","osm_way_id")
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "street_reports" ADD CONSTRAINT "street_reports_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "street_reports_status_created_at_index" ON "street_reports" USING btree ("status","created_at");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "street_reports_user_id_area_id_index" ON "street_reports" USING btree ("user_id","area_id");
