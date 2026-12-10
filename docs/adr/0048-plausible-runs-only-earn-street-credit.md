# 48. Plausible runs only earn street credit

Date: 2026-12-10

## Status

Accepted

## Context

[ADR 0030](0030-city-import-budget-and-plausible-runs.md) keeps activities faster than 7 m/s or longer than 200 km
from opening new cities. It left them "still stored and still crediting streets in cities that exist". The December
security audit showed what that allows: a line drawn over a whole town and declared as run in one minute is credited
like any run, and with it come the city conquest, the badges and the place on the global board
([ADR 0044](0044-global-ranking-on-unique-street-km-runner-profiles-and-badges.md)).

The figures of an activity are declared with it. A file can carry a short distance and a long line, so a rule on the
declared distance alone is passed by lying about it.

We replayed candidate rules, read-only, on the 1,495 real activities in production on 2026-12-10 (8 runners):

- the fastest averages 5.29 m/s and the longest is 43.3 km;
- the summary polyline is often longer than the declared distance: 63 runs by more than 2 %, 11 by more than 10 %,
  2 by more than 20 %, none by more than 50 %. A first idea, refusing a line longer than 1.1 × the distance, would
  have taken the streets of 5 honest runs.

## Decision

Street matching will credit an activity only if a person could have run it, measured on the longer of the declared
distance and the length of its polyline:

- a moving time above zero;
- at most 200 km;
- at most 7 m/s on average.

The limits are the ones of ADR 0030, now defined once (`PLAUSIBLE_RUN` in `coverage-rules.ts`) and applied in
`matchPendingActivities`. An activity that fails is kept and marked matched, with no street. Activities already
matched are not matched again. A run whose distance or moving time changes on Strava is matched again, like one whose
trace changes, so a corrected activity gets its streets.

## Options considered

### Option A — The limits of ADR 0030 on the longer of distance and trace (chosen)

- Pros: refuses 0 of 1,495 real activities, with room to spare (5.29 m/s against 7); a declared distance can no
  longer excuse a long line; no new threshold to explain; no migration.
- Cons: stops only crude fabrications. A drawn activity at a believable pace and length passes.

### Option B — Refuse a polyline much longer than the declared distance

- Pros: catches files whose figures and line disagree.
- Cons: real runs disagree too, up to 22 % here; any threshold that is safe (1.5 ×) adds nothing over option A, which
  already measures on the longer of the two.

### Option C — Cap the new street kilometres credited per day

- Pros: bounds what one day can earn.
- Cons: 7 real runner-days exceed 20 km and one exceeds 30 km (marathons in a new city); a cap that spares them
  (42 km) also spares a drawn 17 km town. Kept as a signal for review, not as a refusal.

## Consequences

### Positive

- Bike rides logged as runs, car trips and instantly "run" drawings earn no street, conquest or badge.
- City discovery and street credit share one definition of a plausible run.

### Negative

- A fabricated activity at a believable pace is still credited: the proof test of the audit (a 16.7 km town drawn and
  declared as 21 km in 1 h 45) still takes the board. The answer to that one remains the admin hold of
  [ADR 0047](0047-activity-provenance-and-an-admin-hold-on-rankings.md).
- A refused activity shows no streets and the app does not say why.
- The limits were checked on 8 runners. A real activity outside them would lose its streets silently.

### Neutral

- Nothing changes for activities already in the database: none of them fails the rule, and none is matched again.
- A change of distance or moving time on Strava now triggers one more matching of that run, with the same result
  when it was already plausible.

## References

- `src/server/coverage/coverage-rules.ts` (`PLAUSIBLE_RUN`)
- `src/server/repositories/coverage-repository.ts` (`matchPendingActivities`)
- `src/server/repositories/activity-repository.ts` (`upsertMany`)
- `src/server/services/city-detection-service.ts` (`isPlausibleRun`)
- `tests/integration/street-coverage.test.ts`
