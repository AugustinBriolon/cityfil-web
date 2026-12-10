# 47. Activity provenance and an admin hold on rankings

Date: 2026-12-10

## Status

Accepted

## Context

The global board ranks runners on unique street kilometres
([ADR 0044](0044-global-ranking-on-unique-street-km-runner-profiles-and-badges.md)). The December security audit
proved on a local database that one activity drawn on a computer, declared at a believable pace, finishes a town and
takes first place. Two things made this impossible to undo:

- We kept nothing Strava says about where an activity came from. A file uploaded by hand and a watch recording were
  the same row, so they could not be told apart afterwards, by a person or by a later detector.
- The only way to take an account off the boards was to delete it, runs and coverage included. Badges and conquests
  are never taken back (ADR 0044), and the only "off the boards" switch belongs to the runner
  ([ADR 0033](0033-ranking-opt-out-and-default-board.md)).

A drawn file at a believable pace cannot be refused activity by activity. Before any automatic rule, we need to see
what happened and to be able to reverse a decision, because a wrong decision lands on an honest runner.

## Decision

We will keep provenance and give the admin a reversible hold, and block nothing automatically.

- **Provenance.** `activities` gains five nullable columns filled from Strava's payload: `manual`, `flagged`,
  `external_id`, `upload_id` and `device_name` (the last one is on activity details only, which the webhook reads).
  Every field is optional when parsing: a payload without them imports exactly as before. An upsert keeps a value
  already stored when the new payload has none. Activities imported before this change keep `NULL`.
- **Ranking status.** `users.ranking_status` is `ranked` (default), `held` (under review) or `excluded` (confirmed),
  with `ranking_status_changed_at`. Only the admin console sets it; the change is written to the audit log line every
  admin action already emits.
- **One exclusion path.** `listHiddenFromRankingIds`, which already feeds every city board, the global board, titles,
  public city boards, share cards and "you were passed" pushes, now also returns runners whose status is not
  `ranked`. No ranking code changes. A held runner keeps their own map, figures, cities and badges.

## Options considered

### Option A — Provenance and a manual, reversible hold (chosen)

- Pros: nothing changes for an honest runner; a mistake is one click to undo; no threshold to guess before real
  histories have been looked at; one function carries the rule everywhere.
- Cons: stops nobody by itself, a cheat stays on the board until an admin sees them; depends on someone looking.

### Option B — Refuse or cap credit automatically (speed, daily new kilometres)

- Pros: acts without anyone watching.
- Cons: thresholds would be set on about ten runners; a marathon in a new city or a watch that syncs a week of runs
  at once looks like a burst; a wrong refusal silently takes streets from an honest runner. Kept for a later
  decision, once provenance has been collected and the rules replayed on real histories.

### Option C — Delete the account

- Pros: already exists.
- Cons: irreversible, erases the runs and coverage of someone who may be honest, and Strava access with them.

## Consequences

### Positive

- A cheat an admin spots leaves every board, title and push in one action, and comes back in one action.
- From this deploy on, each imported activity says whether it was entered by hand, what file it came from and, when
  read through the webhook, what device recorded it: the data a detector needs.
- The board of every other runner is restored without recomputation: boards are sorted on read.

### Negative

- A held runner who opens the board gets the answer of someone who opted out (no place of their own), while their
  settings still show rankings on. Nothing in the app explains it yet.
- A held runner in a month already frozen ([ADR 0046](0046-freeze-finished-months-of-the-season-board.md)) stays in
  that month's stored rows; they are filtered when read, like opted-out runners.
- Provenance is empty for everything imported before this change; a sync only re-reads the last seven days.
- `held` and `excluded` behave the same today. The difference is a label for the admin until a rule needs it.

### Neutral

- A public profile of a held runner can still be opened by its link; only rankings and titles leave.
- Migration `0021` only adds columns: no existing row is rewritten.

## References

- `src/lib/conquest/ranking-status.ts`, `src/server/repositories/user-repository.ts` (`listHiddenFromRankingIds`)
- `src/server/strava/strava-types.ts`, `src/server/strava/run-activity.ts`, `src/server/repositories/activity-repository.ts`
- `src/app/(en)/admin/actions.ts` (`adminSetRankingStatus`), `src/components/admin/account-detail-dialog.tsx`
- `drizzle/0021_activity_provenance_and_ranking_status.sql`
- `tests/integration/abuse-proofs.test.ts`
