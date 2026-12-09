-- When Strava last refused to share the athlete's activities (consent given without activity access). One new nullable
-- column; nothing existing changes. Cleared by the next successful sync or a fresh Strava link.
ALTER TABLE "strava_accounts" ADD COLUMN IF NOT EXISTS "activity_access_denied_at" timestamp with time zone;
