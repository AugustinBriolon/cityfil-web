# 45. Drop Strava webhook events of another subscription

Date: 2026-12-10

## Status

Accepted

## Context

Strava webhook payloads are not signed ([ADR 0005](0005-import-runs-from-summary-polylines-and-verify-webhooks.md)).
We already treat them as hints: the activity is read again with the owner's token before anything is stored or
deleted, so a forged event cannot change data.

It can still spend. Every activity event naming a linked athlete costs one Strava API read, and Strava counts reads
for the whole application (about 1,000 a day). An athlete id is public: it is in the URL of every Strava profile. The
[security audit](../audit/2026-12-security-audit.md) (finding B1) showed that 1,000 anonymous requests to
`/api/webhooks/strava` are enough to stop run sync for every runner until the daily reset, and that nothing limited
them: the route checked the shape of the payload only.

## Decision

We will drop events that do not name our push subscription.

- `STRAVA_WEBHOOK_SUBSCRIPTION_ID` (optional) holds the id Strava gave our subscription;
  `pnpm strava:webhook:subscribe --show` prints it.
- When it is set, the route ignores any event whose `subscription_id` differs, before any database or Strava call.
- A dropped event is answered `200` with an empty body, exactly like a processed one, so the answer does not tell a
  stranger when they guessed the id.
- When it is absent or not a positive integer, every well-formed event is processed as before: a mistyped value
  must not take the routes of the app down with an environment error.

## Options considered

### Option A — Check the subscription id (chosen)

- Pros: no change on Strava's side and no migration; one comparison per request; nothing to do for real events.
- Cons: the id is an integer, not a secret of cryptographic strength. The protection relies on the identical answer:
  an attacker has to send a full burst per candidate id without ever learning which one worked.

### Option B — An unguessable secret in the callback URL

- Pros: a real secret; wrong callers are refused by the path alone.
- Cons: Strava allows one subscription per application, so the production subscription must be deleted and created
  again, with a window in which no webhook is delivered. The secret then appears in Strava's settings and in request
  logs.

### Option C — A database-backed limit per athlete

- Pros: caps the reads one athlete id can trigger whatever the payload says.
- Cons: needs a migration and a write per event; each forged event below the cap still spends quota, and the attacker
  can rotate athlete ids.

## Consequences

### Positive

- A forged event no longer reaches Strava or the database: 1,000 forged requests cost 0 Strava reads instead of 1,000.
- Real events are unaffected: same answer, same processing.

### Negative

- The fix is inactive until `STRAVA_WEBHOOK_SUBSCRIPTION_ID` is set in production, and silently inactive if the value
  is mistyped.
- If the subscription is ever created again, its id changes and the variable must follow, or every real event is
  dropped without an error.
- Each forged request still costs one function invocation; a platform rate limit on the route remains useful.

### Neutral

- Option B stays available on top of this one if forged traffic is ever observed.

## References

- `src/app/api/webhooks/strava/route.ts`, `src/server/services/strava-webhook-service.ts` (`isFromSubscription`)
- `src/server/env.ts` (`STRAVA_WEBHOOK_SUBSCRIPTION_ID`), `scripts/subscribe-strava-webhook.ts` (`--show`)
- https://developers.strava.com/docs/webhooks/
