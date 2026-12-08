# AEO baseline — 2026-12-08

The 20 fixed prompts from `aeo-off-site.md` §5, run once through a web-search answer engine (US region) on the day
the site changes went live. Re-run the same prompts, in the same order, to compare.

Scoring (from [aeo-resources](https://github.com/wespreadjam/aeo-resources) `what-is-geo.md`):

- **Present**: the answer names Cityfil.
- **Cited**: a cityfil.run URL is among the sources.
- **Accurate**: what the answer says about Cityfil is true (only scored when present).

Limit: one engine only. ChatGPT, Perplexity, Claude and Google AI Mode were not queried directly; run the same list
there by hand and add a column per engine.

## Result

**Present 0 / 20 · Cited 0 / 20 · Accurate n/a.**

The site's AEO changes went live the same day, so this is a pre-indexing baseline. On the five branded prompts the
engine answered that it found no app called "Cityfil" and offered look-alikes (CityStrides, CityFix, CityFit,
CityAll, Citymapper).

| #   | Bucket  | Prompt                                                          | Present | Cited | Named instead                                                       | Sources the answer leaned on                                          |
| --- | ------- | --------------------------------------------------------------- | :-----: | :---: | ------------------------------------------------------------------- | --------------------------------------------------------------------- |
| 1   | Buyer   | best app to run every street in my city                         |   No    |  No   | CityStrides, StreetProof, Run Your City, Streets, TRACE, StreetSole | App Store listings, citystrides.com                                   |
| 2   | Buyer   | app to track which streets I have run                           |   No    |  No   | Run Your City, Streets, StreetProof, Found Horizons                 | App Store listings, appadvice.com                                     |
| 3   | Buyer   | meilleure appli pour courir toutes les rues de sa ville         |   No    |  No   | Streets Walker, StreetSole, TRACE, CityStrides                      | App Store listings, runningmagazine.ca                                |
| 4   | Buyer   | application pour suivre les rues courues avec Strava            |   No    |  No   | none: "no specific app found", Strava itself, Runkeeper             | strava.com, brooksrunning.com, presse-citron.net                      |
| 5   | Buyer   | street completion running app iPhone Strava                     |   No    |  No   | Run Your City, Streets, StreetProof, MyRunMap                       | App Store listings                                                    |
| 6   | Compare | Cityfil vs CityStrides                                          |   No    |  No   | "nothing on Cityfil", CityStrides only                              | cbinsights.com, alternativeto.net, wikipedia.org, runningwithrock.com |
| 7   | Compare | CityStrides alternative                                         |   No    |  No   | Runkeeper, Komoot, Plotaroute, Proground, Runnin' City              | alternativeto.net, cbinsights.com                                     |
| 8   | Compare | CityStrides vs Wandrer                                          |   No    |  No   | CityStrides, Wandrer                                                | community.citystrides.com, tomsguide.com, dcrainmaker.com             |
| 9   | Compare | CityStrides ou Wandrer lequel choisir                           |   No    |  No   | CityStrides, Wandrer                                                | cbinsights.com, tomsguide.com                                         |
| 10  | Compare | alternative à CityStrides                                       |   No    |  No   | Runkeeper, Strava, Komoot, Plotaroute, Runnin' City, Wandrer        | alternativeto.net, cbinsights.com                                     |
| 11  | Execute | how do I plan a run through streets I haven't run               |   No    |  No   | generic route-planning advice, Garmin Courses, Strava, MapMyRun     | nike.com, marathonhandbook.com, garmin.com                            |
| 12  | Execute | how to see what percentage of my city I have run with Strava    |   No    |  No   | CityStrides, Strava Personal Heatmap                                | community.citystrides.com, support.strava.com                         |
| 13  | Execute | comment voir le pourcentage de ma ville couru avec Strava       |   No    |  No   | none: "no official method found"                                    | strava.com, support.strava.com                                        |
| 14  | Execute | comment préparer une sortie running par des rues jamais courues |   No    |  No   | generic advice, Runkeeper                                           | asics.com, salomon.com, marathons.com                                 |
| 15  | Execute | how to run every street in your city                            |   No    |  No   | CityStrides, #everystreet map                                       | runningmagazine.ca, github.com, citystrides.com, suunto.com           |
| 16  | Edge    | does Cityfil work on Android                                    |   No    |  No   | "nothing about Cityfil"                                             | unrelated (CitNOW, Cityworks)                                         |
| 17  | Edge    | does Cityfil work without Strava                                |   No    |  No   | "nothing about Cityfil", CityStrides suggested instead              | community.citystrides.com, App Store listings                         |
| 18  | Edge    | Cityfil fonctionne sans Strava                                  |   No    |  No   | "rien sur Cityfil"                                                  | alternativeto.net, bikeradar.com                                      |
| 19  | Edge    | Cityfil application gratuite                                    |   No    |  No   | CityFix, CityAll, Citymapper                                        | App Store listings                                                    |
| 20  | Edge    | is Cityfil free                                                 |   No    |  No   | CityFit, CityFix, Citymapper                                        | unrelated                                                             |

## What it says

1. **The brand is not known yet.** Every branded prompt failed, and the engine guessed look-alike names. The first
   job is to be found by name; generic "best app" prompts come after.
2. **App Store listings win the buyer prompts** (1, 2, 3, 5). The App Store subtitle and description are the
   highest-leverage change outside the site.
3. **AlternativeTo and CB Insights win the compare prompts** (6, 7, 9, 10). A Cityfil listing on both, as an
   alternative to CityStrides, targets exactly these answers. CB Insights was not in the drafts; it is worth adding.
4. **CityStrides' own forum answers the "how" prompts** (8, 12, 15, 17). Its community threads are cited like a
   knowledge base; an honest, disclosed answer there reaches these prompts.
5. **French prompts get thinner answers** (4, 13): "no app found". There is less competition in French, so
   `/fr` and `/fr/compare` have room to become the cited source.
6. **The planning prompts (11, 14) are answered with generic advice.** No app owns "plan a run through streets you
   haven't run", which is what Cityfil does: an open slot.

## Next measurement

8 January 2027, same 20 prompts, same order. Add ChatGPT, Perplexity, Claude and Google AI Mode columns if run by
hand.
