# 55. One live pipeline chain per runner

Date: 2026-12-11

## Status

Accepted. Builds on [ADR 0054](0054-deliver-pipeline-hops-through-vercel-queues.md).

## Context

A runner's background work runs as a chain of hops (history pages, then city discovery, matching and street
imports). Five places start a chain at hop 0: the mobile snapshot `/api/mobile/me`, a sync, linking the city the
runner stands in, a run upload, the Strava webhook, and the watchdog cron. Nothing stopped a start while the
runner's chain was already running. On 2026-12-11 one runner's chain bounced between a cities hop and an import
hop that could claim nothing, up to the 400-hop cap; every app poll of `/me` (every 2 s during an import) and the
watchdog started another. Function duration rose 45 times in a day (0.08 to 3.85 GB-hours an hour) and the
database pooler ran out of connections.

## Decision

- A table `pipeline_leases (user_id, chain, expires_at)` holds one lease per runner and chain. History pages are
  the `history` chain; discovery, matching and street imports are the `cities` chain (they hand work to each
  other).
- A hop 0 takes its chain's lease with one conditional upsert (`acquire`). When the lease is held and not expired
  the hop is dropped with an info log: the live chain already does that work.
- Every later hop extends the lease (`renew`) and is never dropped, so a running chain cannot be cut by its own
  lease. A hop that starts no hop of its own chain gives the lease back (`release`); a hop 0 that throws gives it
  back too, so the queue's retry can take it.
- The lease lasts 15 minutes (`PIPELINE_LEASE_MS`): more than one hop (300 s) plus a queue retry, so a live chain
  keeps it, and short enough that the watchdog cron (every 10 minutes, ADR 0053) restarts a dead chain soon after.
- Times come from the database clock, so instances with skewed clocks agree.
- `/api/mobile/me` starts nothing: the app polls it every 2 s during an import. Reviving an import whose hop died
  (`reviveStalled`) moves to the watchdog cron, for every runner at once.

## Options considered

### Option A — A lease row per runner and chain (chosen)

One small table, one statement per hop, correct across instances and queue redeliveries.

### Option B — A Postgres advisory lock held during the hop

Only guards one hop at a time, not a chain spread across many invocations, and through the PgBouncer
transaction pooler a session lock is not reliable.

### Option C — Only stop `/me` from starting chains

Removes the worst starter but leaves the webhook, sync, upload and watchdog able to stack chains.

## Consequences

### Positive

- At most one live chain per runner and chain; extra starts cost one upsert.
- The watchdog no longer stacks a chain on top of a live one.

### Negative

- A start that arrives while a chain is finishing its last hop is dropped. Work it would have seen (a run
  inserted at that instant) waits for the next start or the watchdog, at most about 10 minutes.
- Parallel branches of one chain (a cities hop starting an import and another cities hop) share one lease: the
  first branch to end releases it, so a start may slip in until the other branch's next hop renews it. Bounded to
  one extra chain, as before this ADR but rarer.

### Neutral

- Migration `0026_pipeline_leases` only adds the table.

## References

- `src/server/pipeline/pipeline-lease.ts`, `src/server/repositories/pipeline-lease-repository.ts`
- Vercel alert `ag_01a26587-b568-7471-8fd1-8e3dc08696e1` (2026-12-11)
