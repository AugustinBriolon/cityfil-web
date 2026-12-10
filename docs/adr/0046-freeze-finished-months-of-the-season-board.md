# 46. Freeze finished months of the season board

Date: 2026-12-10

## Status

Proposed.

## Context

The season board ([ADR 0044](0044-global-ranking-on-unique-street-km-runner-profiles-and-badges.md)) ranks runners
on the new streets of the current UTC month. `runner_stats` holds one row per runner with that month's metres, so on
the 1st the previous month is overwritten at each runner's next refresh: who won a month is lost the day it ends.
Runners asked to look back at a past month.

A past month can be recomputed from coverage (`sumNewStreetMeters` over that month's window), but the answer moves:
a late Strava import, a city re-import or a rematch changes it, and the query scans every runner's credited segments.

## Decision

- A finished month is **frozen once** in `runner_season_results` (`season_id`, `user_id`, `meters`, `frozen_at`):
  one row per runner who had an account before the month ended, 0 m included, recomputed from coverage at that
  moment. A month already frozen is never written again.
- A Vercel cron freezes the month that ended at 00:05 UTC on the 1st. If that run is missed, the first board request
  of the new month freezes it instead. Only the month that just closed is frozen on demand: a client cannot make the
  server compute arbitrary months. Older months are frozen by hand with `scripts/freeze-season.ts <YYYY-MM>`.
- The live month stays computed from `runner_stats`, as before. `GET /api/mobile/rankings?season=YYYY-MM` reads a
  frozen month; the response lists the months available (`seasons`).
- Privacy is applied when a month is **read**, not when it is frozen: a runner who opts out of rankings or goes
  private afterwards disappears from, or is anonymised on, past months too, and deleting an account deletes its rows.

City rankings also give a `profileId` on the lines whose runner the viewer may open, under the same rule as the
global board, so a profile opens from a city's ranking.

## Consequences

- Past months are one indexed read, and stable.
- A frozen month does not follow later corrections of coverage. Dropping its rows and running the script again
  rebuilds it from today's coverage.
- Rank badges for a past month are not derived from this table yet.
