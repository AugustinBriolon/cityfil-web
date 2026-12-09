# Global ranking, runner profiles and badges — implementation plan

Decision: [ADR 0044](../../adr/0044-global-ranking-on-unique-street-km-runner-profiles-and-badges.md). Each phase ends
green (`pnpm lint && pnpm typecheck && pnpm test`, plus `pnpm test:integration` when a repository changes), is seen
on screen when it touches UI, and is committed and pushed on its own.

## Acceptance criteria (what proves it, beyond the authors)

1. **Size neutrality, as a test.** In a synthetic world, 10 km run in an 18 km commune and 10 km run in a 300 km
   city give the same season and all-time score.
2. **Replay against production.** A read-only script recomputes `runner_stats` from production coverage and matches
   the city percentages already shown in the app to within 1 m per city (same SQL, same soft credit).
3. **Privacy, as a test.** No board or profile response contains the id, name or avatar of a private runner who is
   neither the viewer nor one of their rivals, and an opted-out runner appears nowhere (ADR 0033).
4. **Badge rarity after 30 days**, from `runner_badges`: every active runner holds at least one badge; no tier above
   Explorer 250 is held by more than half of them; Season 30 stays near the top 10 % of months. If not, tiers are
   added (never removed).
5. **Design checks.** Every badge stays readable at 44 pt on iOS and 32 px on the web, passes WCAG AA contrast for
   its label on the dark background, and is told apart by shape alone (greyscale screenshot).
6. **Behaviour after 30 days.** Share of new street km run in communes under 25 km of streets, before and after
   launch: a jump means the board is being farmed.

## Phase 1 — Stats and badge rules (pure, `src/lib/conquest/`)

- `runner-score.ts`: `rankByMeters(rows, viewerId, limit)`, reusing the stable tie-break and the viewer window of
  `ranking.ts` (extract the shared sort instead of copying it).
- `badges.ts`: the badge catalogue as data (family, tier, threshold, size classes for Conquest) and
  `earnedBadges(stats, completedCities)` → badge ids. Thresholds live only here.
- Unit tests: tiers at and just under each threshold, Conquest size class edges (25/100/400 km), stable ties,
  the size-neutrality case of criterion 1.

## Phase 2 — Storage and refresh

- Migration `runner_stats` and `runner_badges` (`pnpm db:generate --name runner_stats_and_badges`). Additive only:
  no existing table changes, nothing deleted. Do **not** run `db:migrate` against `.env.local` (production) until
  the phase is reviewed.
- `CoverageRepository.computeRunnerStats(userId, season)`: one query built on `CREDITED_SEGMENTS_SQL` and the same
  soft credit as `listCityRankings`; season metres from the first month each segment was credited.
- `RunnerStatsRepository`: `upsert`, `listRanked(board, seasonId)`, `insertBadgesIfAbsent`, `listBadges(userId)`.
- `ConquestService.refreshForUser` writes stats and new badges after the existing conquest stamping. Badges earned
  during the first history import take the import time; `run-notify-service` sends one summary, not one push each.
- Backfill script `scripts/backfill-runner-stats.ts` (idempotent, insert-if-absent).
- Tests: fakes in `tests/fakes/`, service tests for refresh and import stamping, integration test of the stats query
  on the synthetic city of `tests/integration/street-coverage.test.ts`. Criterion 2 replay script.

## Phase 3 — Mobile API

- `GET /api/mobile/rankings?board=season|alltime&scope=everyone|rivals&limit=` → `{ updatedAt, total, entries, you }`.
  An entry carries `profileId` only when `canSeeRunner` holds for that runner with rivals from any city.
- `GET /api/mobile/runners/:profileId` → stats, both ranks, titles held, badges with `unlockedAt`; 404 when the
  viewer may not see that runner (same answer as a missing one, so ids cannot be probed).
- `GET /api/mobile/badges/conquest/:areaId` → the city's street network path from `publicCities.streetMap`, cached.
- Tests: route tests for scopes, opted-out viewer (`you: null`), and the privacy rule of criterion 3.

## Phase 4 — iOS

- Conquest gets a "Runners" segment next to the cities list: season / all-time switch, podium and rows reused from
  `CityBoardView` (`Podium`, `RankRow`), rows with a `profileId` open the profile.
- `RunnerProfileView`: avatar, name, ranks, unique km, communes, cities at 100 %, titles as crowns, badge grid; a
  tap opens a badge sheet (name, how it was earned, date). Own profile offers going public when private.
- `BadgeView`: one parametric SwiftUI view. Shape by family (Explorer hexagon, Season circle, Communes shield,
  Conquest the city's own streets in a frame by size class), material by tier from `Palette` (Ink → Paper →
  Ember, plus a lit Ember for the top tier). Locked badges drawn as outlines with progress to the next tier.
- Unlock moment: one celebration for the newest badge on opening Conquest, reduced-motion aware.
- Verify in the simulator: own profile, a public rival, an anonymous row (not tappable), greyscale and 44 pt checks
  of criterion 5.

## Phase 5 — Web (optional, after iOS ships)

- Same `BadgeView` as an SVG React component on the public profile of public runners only; reuse the city
  `badge.svg` route's caching for Conquest badges.

## Out of scope

- Changing the default profile visibility.
- Regional boards (département filter on `areas.insee_code`): only once there are enough runners per département.
- Removing or renaming badges once earned.
