-- Additive only: a new table of short-lived leases (ADR 0055), safe to drop and rebuild at any time.
CREATE TABLE IF NOT EXISTS "pipeline_leases" (
	"user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE cascade,
	"chain" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	CONSTRAINT "pipeline_leases_user_id_chain_pk" PRIMARY KEY("user_id","chain")
);
