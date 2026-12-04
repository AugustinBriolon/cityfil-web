# 34. Saved routes: planned on the web, run on the phone

Date: 2026-12-04

## Status

Accepted.

## Context

A route existed only while the phone showed it: the planner returned it, the app kept it in memory, and any change
dropped it. A runner could not prepare a run on a large screen and find it on the phone, and the web had no way to
plan at all. The phone and the web are two clients of one profile, so the route has to live on the profile.

## Decision

- **One new table, `saved_routes`** (migration `0015_saved_routes`). Additive: no existing table or row changes.
  Routes go with the account (`ON DELETE CASCADE` on the user). The city is kept by its OSM relation id without a
  foreign key, with the city's name beside it: re-importing a city replaces its rows and must never delete a
  runner's routes.
- **The plan is stored as the planner returned it** (`plan` JSON: the streets as GeoJSON in route order, and the
  turns), not re-encoded. The phone reads a saved route with the code that reads a fresh plan, so there is no second
  format to keep in step.
- **The shape is a contract with a version.** `src/lib/routes/saved-route.ts` validates every write
  (`newSavedRouteSchema`); `schema_version` is stored on each row so an older app can skip a shape it does not know.
  `tests/fixtures/saved-route.json` is the agreed example: this repository's tests parse it, and the iOS tests decode
  a copy of the same file.
- **Both clients plan through one function**, `planCityRun` (`src/server/coverage/city-run-plan.ts`). The mobile
  route `GET /api/mobile/cities/plan` and the web action call it, so a route saved on the web is the route the phone
  would have drawn.
- **API**: `GET` and `POST /api/mobile/routes`, `GET` and `DELETE /api/mobile/routes/{id}`, with the mobile bearer
  token. Lists leave the streets out. Another runner's route answers 404, never 403. The web uses Server Actions on
  the same repository with the session cookie.
- **Limits at the boundary**: 50 routes a runner, 20 000 points a plan, names of 80 characters.
- **No service layer**: the repository is exposed from the composition root, as push devices are. There is no rule
  beyond ownership and the limit.

## Consequences

- A saved route is a snapshot. Streets run after saving stay on it; the gain shown is the one estimated when it was
  planned.
- The web plans generated routes only. Drawing a route by hand stays on the phone, which snaps to streets with its
  own street graph and Apple's walking directions; the web has neither.
- Routes drawn or generated on the phone are not saved yet: the endpoints accept them, the app does not send them.
- The migration must be applied to the production database before this code is deployed: the web's `/plan` page
  reads the table on every load.
