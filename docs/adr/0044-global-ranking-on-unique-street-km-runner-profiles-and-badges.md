# 44. Global ranking on unique street km, runner profiles and badges

Date: 2026-12-09

## Status

Proposed.

## Context

Rankings exist only per city ([ADR 0009](0009-city-rivalries-public-profiles-and-titles-after-100.md),
[ADR 0033](0033-ranking-opt-out-and-default-board.md)): a runner sees the runners of cities they ran, nobody else.
We want one board shared by every runner, a profile to open from it, and badges worth showing on that profile.

Measured on production on 2026-12-09 (read-only, anonymised; 10 accounts, 8 with matched runs, 134 cities):

- City street networks run from 18 km (10th percentile) to 315 km (90th) and 2,117 km (largest): finishing a
  large city costs about 17 times what a small commune costs.
- No runner has finished a city yet; the median share of a city run is 4.6 %.
- Ranked against effort (unique street km), a board by count of 100 % cities correlates at −0.40 (Spearman), by
  average share at 0.26 (a runner with 2 cities and 60 km ranks first, ahead of one with 487 km), by sum of shares
  at 0.86 (it counts cities passed through, so small communes pay most).
- A runner adds a median of 6.9 km of new streets in a month with runs (p75 14.2, p90 24.0, best 63.0).
- 7 of 10 profiles are private (the default), 3 public; none opted out of rankings.

ADR 0009 already rejected a global board of percentages because everyone ties at 100 %.

## Decision

**Score.** The global board ranks runners on **unique street kilometres**: the street length they have credited
across all cities, with the partial credit of [ADR 0013](0013-partial-street-coverage-credit.md) and twin
carriageways of [ADR 0023](0023-twin-carriageways-credited-in-coverage.md), the same figure that drives city
percentages. A kilometre counts the same in a commune and in a capital, so city size cannot be farmed, the score
has no ceiling, and every runner with a run has one.

**Two boards.**

- **Season**: new street km first credited during the current UTC month (`keeperSeason`), so a newcomer can lead
  in their first month.
- **All time**: unique street km since the first run.

Both drop opted-out runners (`withoutHidden`, ADR 0033). The `rivals` scope ranks the viewer with the union of
their rivals across cities.

**Stored, not live.** A `runner_stats` row per runner (`unique_meters`, `communes_explored`, `cities_completed`,
`season_id`, `season_meters`, `updated_at`) is refreshed by `ConquestService.refreshForUser`, which the pipeline
already calls after coverage matching. A board is then a sort over a few rows instead of a scan of every credited
segment.

**Profiles.** A ranked row opens the runner's profile: name, avatar, both ranks, unique km, communes explored,
cities at 100 %, titles held, badges. Who can open what follows `canSeeRunner`, extended from one city to any:

- yourself, any public profile, and any runner you share a city rivalry with;
- anyone else is a row with no name, no avatar and **no id**, so it cannot be opened or traced back, as today.

**Badges.** Earned once, never taken back, stored in `runner_badges(user_id, badge_id, unlocked_at)` with
insert-if-absent, like `city_conquests`. The family sets the shape and the tier sets the material:

| Family   | Earned for                                          | Tiers                                                 |
| -------- | --------------------------------------------------- | ----------------------------------------------------- |
| Explorer | Lifetime unique street km                           | 10, 25, 50, 100, 250, 500, 1,000, 2,500               |
| Season   | New street km in one month (one per month, counted) | 5, 15, 30                                             |
| Communes | Communes with at least 1 km credited                | 5, 10, 25, 50, 100                                    |
| Conquest | One per city finished (`isCityComplete`)            | Frame by size: under 25 km, 25–100, 100–400, over 400 |

Thresholds are chosen against the data above: every current runner holds Explorer 50 and nobody holds 500, and
Season tiers sit near the 50th, 75th and 90th percentiles of a month. A Conquest badge draws that city's own
street network (`publicCities.streetMap`), so each one is unique and a large city's badge looks rarer than a
commune's.

Founder, Conqueror and Keeper stay **titles**, shown as crowns on the profile and not as badges, because they can
be lost.

Badges earned by the first history import are stamped at import time and shown in one summary, with no push for
each one.

## Options considered

### Option A — Unique street km, two boards, stored stats (chosen)

- Pros: neutral to city size by construction; same figure as the city percentages; works today with no finished
  city; the season keeps the board open to newcomers.
- Cons: rewards volume over finishing; a runner who finishes a commune gains no more than one who runs the same
  km anywhere (Conquest badges carry that reward instead). One more table to keep in step with coverage.

### Option B — Count of cities at 100 %, or percentage

- Pros: matches the product's "finish your city" promise; simple to explain.
- Cons: empty today (no finished city); a 18 km commune counts like a 2,117 km city; ties at 100 % (ADR 0009).

### Option C — Percentage weighted by city size (share × √km or × log km)

- Pros: keeps "percentage" in the wording.
- Cons: ranks runners in the same order as option A on current data (Spearman 1.00 and 0.95), with an exponent
  nobody can explain or check on their own runs.

### Option D — Live query instead of `runner_stats`

- Pros: no new table, never stale.
- Cons: scans every credited segment of every runner per board view; the per-city version of this query is
  already the slowest of the conquest service.

### Option E — Open every ranked profile

- Pros: every row can be opened.
- Cons: breaks the private-by-default promise of ADR 0009 for 7 runners out of 10.

## Consequences

### Positive

- A runner of a small commune and a runner of a large city compete on the same terms.
- Every runner with a matched run has a score, a rank and at least one badge from the first sync.
- Profiles reveal nothing new about private runners: they still appear unnamed and cannot be opened.

### Negative

- With private as the default, most rows cannot be opened (7 of 10 today). The profile screen offers going
  public, but the default does not change.
- `runner_stats` can lag a run until the pipeline refreshes it; the board shows `updated_at`.
- Badge thresholds are set on 8 runners and will need revisiting: a change adds tiers, it never removes a badge
  already earned.

### Neutral

- Titles keep their per-city rules from ADR 0009; only their display moves onto the profile as well.

## References

- `src/lib/conquest/ranking.ts`, `src/lib/conquest/city-titles.ts`, `src/lib/conquest/visibility.ts`
- `src/server/services/conquest-service.ts`, `src/server/repositories/coverage-repository.ts`
- `src/server/repositories/public-city-repository.ts` (`streetMap`)
- Plan: `docs/superpowers/plans/2026-12-09-global-ranking-profiles-badges.md`
