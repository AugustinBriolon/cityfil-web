# 42. Leave sidewalks and crossings out of imports

Date: 2026-12-10

## Status

Accepted.

## Context

Street imports keep footways, paths and steps as navigation connectors: they never count for coverage, they only let
the planner link streets (`NAVIGATION_CONNECTOR_HIGHWAY_TYPES`). In production on 10 December 2026, connectors were
41% of all street segments; in Colombes, 51%, and two thirds of their length lay within 15 m of a street. Much of
OpenStreetMap maps sidewalks (`footway=sidewalk`) and the crossings between them (`footway=crossing`) as ways of
their own, beside the street they double. With every commune above 20,000 residents being imported (ADR 0041),
storage and planning time grow with them.

## Decision

Street queries leave out `footway=sidewalk` and `footway=crossing` (`DUPLICATE_FOOTWAYS` in the Overpass client).
Other footways, paths and steps stay: park alleys, passages between streets, stairs.

Measured on Colombes, imported twice into the same database with and without the filter (10 December 2026):

|                                             | With                        | Without                      |
| ------------------------------------------- | --------------------------- | ---------------------------- |
| Segments                                    | 5,654                       | 3,700 (−35%)                 |
| Connectors                                  | 2,948                       | 994 (−66%)                   |
| Row bytes                                   | 916 kB                      | 607 kB (−34%)                |
| Street km counted                           | 110.7                       | 110.7                        |
| 5 / 10 / 15 km loops (km, planning time)    | 5.32 · 9.88 · 11.14, ~1.1 s | 5.31 · 10.15 · 11.20, ~0.7 s |
| Runnable km cut off from the city's network | 0.36                        | 0.99                         |

Of the extra 0.63 km cut off, 725 m are streets that touch the city boundary and continue into neighbouring communes,
whose streets the planner loads along the boundary in production; the test database held Colombes alone. One unnamed
pedestrian zone (274 m, 0.25% of the city) is left reachable only by a run, not by a plan. Keeping crossings without
sidewalks changed nothing to connectivity, so both are left out.

## Consequences

- Coverage is unchanged: connectors never counted.
- Plans are computed faster and pages carry smaller street maps.
- Cities imported before this lose their sidewalks without a re-import: `pnpm osm:prune-duplicate-footways` asks
  Overpass for the ids of the sidewalk and crossing ways in each city's box (ids only, a few kilobytes) and deletes
  the connector segments drawn from them. A re-import would fetch every street again and leave the city pending
  while it runs; pruning keeps it ready, and touches only segments that do not count, so no figure moves.
- The bulk import estimate uses 8.6 kB per street km instead of 13 kB (`BYTES_PER_STREET_KM`).
