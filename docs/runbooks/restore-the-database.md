# Restore the database to an earlier point in time

When to use: production data was damaged (a bad migration, a script run against `.env.local`, an attack that
wrote rows) and has to go back to how it was before.

Drilled on 2026-12-11 against a copy; the switch of production itself (step 5) has never been done.

## What you can restore, and what you cannot

- **Only the last 24 hours.** The Neon project keeps 24 hours of history (`history_retention_seconds: 86400`) and
  holds no snapshot. Damage noticed later than that cannot be undone from Neon.
- The production branch is not protected: anyone with the project's API key can reset or delete it.
- A restored copy shares the database owner's password with production. Treat it as production.

## Steps

1. **Stop the damage first.** If it is still happening, pause the cause (revert the deploy, revoke the leaked key,
   hold the account) before restoring, or the restored copy is damaged again.
2. **Pick the moment.** A UTC time just before the damage, within the last 24 hours. Vercel runtime logs and
   `updated_at` columns help find it.
3. **Make a copy at that moment**, without touching production: in the Neon console, Branches → Create branch →
   parent `production`, "Past data" at that time, with a compute. Or through the API:
   `POST /projects/<project>/branches` with `branch.parent_timestamp` set to the time.
4. **Bring the copy up to date and check it**, with `DATABASE_URL` pointing at the copy's endpoint:
   1. `pnpm tsx scripts/migrate.ts`. The copy has the schema of that moment, which can be older than the deployed
      code: the drill restored version 20 while the code expected 25.
   2. `pnpm tsx scripts/backfill-street-offsets.ts` if migration 0024 was among those applied.
   3. Compare counts with production: users, activities, `activity_street_segments`, `runner_badges`, migrations.
   4. Run the app locally against the copy (`pnpm build && pnpm start` with that `DATABASE_URL`) and open the admin
      console.
5. **Switch production** (never exercised). Either:
   - Neon's "Restore" on the `production` branch to the same time, which keeps the current state as a backup branch;
     the connection string does not change. Preferred.
   - Or point Vercel's `DATABASE_URL` (Production) at the copy's pooled endpoint and redeploy.
6. **Redo what happened after the chosen moment**, which the restore threw away:
   - admin decisions: holds and exclusions from rankings, "Sign out everywhere";
   - city imports finished since: re-queue them (`pnpm osm:enqueue-priority-cities` or the runners' own syncs);
   - runs imported since: a manual sync per runner, or wait for the next webhook;
   - usage counters reset, which is harmless.
7. **Delete the copy** once production is confirmed, so its compute stops costing.

## Timings measured in the drill

Copy of production as of 11 hours earlier, 10 runners, 1,495 activities, 2 million street segments:

| Step                                 | Time        |
| ------------------------------------ | ----------- |
| Branch created and answering queries | about 24 s  |
| Migrations from version 20 to 25     | 2 s         |
| Street offset backfill (1,495 runs)  | 49 s        |
| **Usable, checked copy**             | **< 2 min** |

What the copy had lost compared with production: 197 cities and 1.5 million street segments imported in those
11 hours, and the hold placed on the App Review account. Runs, badges and runners were identical.
