# 56. Keep crawlers from replanning city loops

Date: 2026-12-11

## Status

Accepted. Amends [ADR 0038](0038-suggested-city-loops-and-route-generator.md) (loop cache) and
[ADR 0041](0041-import-every-commune-above-a-population.md) (daily bulk import limit).

## Context

After the pipeline incident of 2026-12-11 (ADR 0055), the two largest remaining sources of function time were
public, not runner work:

- `/fr/courir/[ville]/parcours-<n>-km` served 2,549 requests in two days, 88 % of them cache misses. ClaudeBot
  alone made 1,414 of the misses. Each miss plans a loop over the city's streets, which takes seconds on a big
  city. Loops were cached for one day, so a crawler walking every city × distance replanned most of them daily.
- The bulk commune import (200 a day) drove most of the import cron's 4 to 11 GB-hours a day.

## Decision

- **Training crawlers skip the loops.** `robots.txt` gives GPTBot, ClaudeBot, CCBot, Bytespider and
  meta-externalagent their own group that also disallows `/fr/courir/*/parcours-`. They gather training data and
  cite nothing. Answer engines (OAI-SearchBot, Claude-SearchBot, PerplexityBot, the `-User` agents) and search
  engines keep every public page: they are how Cityfil gets cited.
- **No loop for a page no search result points to.** `loadCityRoute` returns null, so the page is a 404, for a city
  that is not indexable (`isCityIndexable`). The sitemap and the route generator already list only indexable cities.
- **Loops are cached a week** (`ROUTE_REVALIDATE_SECONDS`, page `revalidate = 604800`). A newcomer's loop only
  changes when the city's streets are re-imported.
- **50 bulk imports a day** (`BULK_IMPORTS_PER_DAY`), down from 200.

## Options considered

### Option A — Block every AI crawler

Rejected: answer engines citing Cityfil is a goal of the public pages.

### Option B — Training crawlers, indexable gate, weekly cache (chosen)

Cuts the repeated work at its three causes without hiding any page from search or answer engines.

## Consequences

- A loop can stay up to a week older than the city's streets after a re-import. Nothing refreshes it sooner. That
  is acceptable: a loop's streets rarely disappear.
- Training crawlers stop seeing loop pages. They still read the city pages.
- The bulk import of France's communes takes about four times longer to finish.
