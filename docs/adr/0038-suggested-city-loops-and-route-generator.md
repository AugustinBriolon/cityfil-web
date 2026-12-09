# 38. Suggested city loops and a route generator

Date: 2026-12-09

## Status

Accepted.

## Context

"Parcours running {ville}", "boucle 10 km {ville}" and "générateur de parcours running" are searched for a ready
route, ideally a GPX file. The app already plans loops through a runner's unrun streets (ADR 0017, 0018, 0025), but
only for a signed-in runner. The French guide also sat at an English address (`/fr/run-every-street`)
(`docs/marketing/seo-geo-brief.md`, phase 2).

## Decision

- **Loops for a newcomer.** `/fr/courir/{ville}/parcours-{5|10|15}-km` shows a loop planned as if nobody had run the
  city: every street counts as new, so no runner's coverage shows through. `loadPlanSegments` moved out of the
  coverage repository so the app (a runner's covered segments) and the public pages (`NO_COVERED_SEGMENTS`) share
  it; the planner is unchanged.
- **Start near the centre.** The loop starts on the street nearest the city's `ST_PointOnSurface`, named on the page.
  No new data is needed; a town hall or station start can come later.
- **Three distances only**, so the pages, their map (`trace.svg`, the loop over the city's streets) and their GPX
  (`trace.gpx`, a timeless track) form a finite set the daily cache holds. Each loop is planned on the first visit
  of the day (`unstable_cache`, ISR, `maxDuration = 60`), about 2.5 s for Colombes. Loop pages follow their city's
  indexing.
- **The generator only routes.** `/fr/generateur-parcours` is a plain form (city, distance) whose target redirects
  (303) to the loop page, after validating both: no planning on demand, so no open door to run the planner, and no
  open redirect.
- **The French guide moved** to `/fr/courir-toutes-les-rues`, with a 301 from the old address (`next.config.ts`).
  `GUIDE_PAIR` is the one place the address is written.

## Consequences

- A loop can lag a day behind OpenStreetMap updates.
- The suggested loop is the same for everyone; the page sends runners to the app for one through their own unrun
  streets.
- Hand-written guides for large cities and an English version stay for later.
