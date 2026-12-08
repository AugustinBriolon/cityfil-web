# Off-site answer-engine drafts

Drafts to publish by hand from the founder's own accounts. Nothing here is posted automatically.
Method and sources: [aeo-resources](https://github.com/wespreadjam/aeo-resources) (`practical.md`,
`how-ai-engines-cite.md`). Facts match `public/llms.txt` and `src/lib/city-figures.ts`: update all three together.

## 1. AlternativeTo listing

Why: alternativeto.net is cited by answer engines on three compare prompts of the 8 December baseline
("Cityfil vs CityStrides", "CityStrides alternative", "alternative à CityStrides").
Where: <https://alternativeto.net/> → "Add application" (needs an account). Then, on each competitor's page, suggest
Cityfil as an alternative: CityStrides and Wandrer are listed there; check whether Run Your City and StreetProof
are before suggesting them.

- **Name:** Cityfil
- **Website:** https://cityfil.run
- **Platforms:** iPhone, Online (AlternativeTo's label for web apps)
- **App Store link:** https://apps.apple.com/app/id6819734478
- **Licence:** Free, proprietary
- **Category:** Sports & Fitness → Run Trackers (the category CityStrides is in)
- **Tags:** running, street-completion, every-street, strava, route-planner, openstreetmap
- **Features to tick:** Strava integration, Route planning, Turn-by-turn navigation, Voice guidance, Leaderboards,
  OpenStreetMap, Dark mode (only those the form offers)
- **Short description (136 characters, under the 160 limit):**
  Shows what percentage of each city you have run, from your Strava history, and plans your next run through the
  streets you have not run.
- **Description:**
  Cityfil is a free street-completion running app for iPhone and the web. It reads your Strava history, shows what
  percentage of each city's streets you have run, and plans a loop of the distance you choose through streets you
  have not run yet. On iPhone, a voice calls every turn with the screen locked.

  Streets come from OpenStreetMap and are cut into pieces of 50 m at most; a piece counts once 85% of it lies within
  20 m of a run. Each city has a leaderboard and three titles: Founder (first to run every street), Conqueror
  (finished the city in the fewest kilometres) and Keeper (ran the most of it this month). 99 cities were mapped by
  26 November 2026.

  Compared with CityStrides: Cityfil plans each run for you and guides it by voice; CityStrides has the larger
  community, more trackers and counts walks too.

  Limits: no Android app (the web app works on Android, without voice), a Strava account is required, and only
  runs and trail runs count.

- **Screenshots:** reuse the App Store screenshots (map with run and unrun streets, route planner, voice guidance,
  city leaderboard).

## 1b. CB Insights profile

Why: the 8 December baseline found CB Insights cited on four compare prompts ("Cityfil vs CityStrides",
"CityStrides alternative", "CityStrides ou Wandrer", "alternative à CityStrides"); its CityStrides page lists
competitors, and Cityfil is not among them.
Where: search for Cityfil on <https://www.cbinsights.com/>; if there is no profile, use the site's company
submission or contact form. Not verified: whether CB Insights accepts self-submitted profiles for a company this
size, or how long review takes.

Fill the fields marked **[to fill]** yourself; nothing below is invented.

- **Company name:** Cityfil
- **Website:** https://cityfil.run
- **Founded:** 2026
- **Headquarters:** **[to fill: city, country]**
- **Status:** Private, bootstrapped (no outside funding) **[confirm]**
- **Industry / sector:** Consumer · Sports & Fitness · Mobile apps
- **Tags:** running, street completion, every street, Strava, route planning, OpenStreetMap
- **Business model:** Free app
- **Platforms:** iOS (App Store), web app
- **Competitors to list:** CityStrides, Wandrer, Run Your City, StreetProof
- **Short description (one sentence, third person):**
  Cityfil is a free street-completion running app for iPhone and the web that reads a runner's Strava history,
  shows the percentage of each city's streets they have run, and plans runs through the streets they have not.
- **Long description:**
  Cityfil turns a runner's Strava history into a map of every street they have run, city by city, with a
  completion percentage for each. Streets come from OpenStreetMap and are cut into pieces of 50 m at most; a piece
  counts once 85% of it lies within 20 m of a run. Given a distance, the app draws a loop from where the runner
  stands through streets they have not run yet, and on iPhone it calls each turn aloud. Each city has a leaderboard
  and three titles: Founder, Conqueror and Keeper. Cityfil had mapped 99 cities by 26 November 2026. It is
  available in English and French.
- **Founder:** Augustin, founder **[add surname and LinkedIn if you want them listed]**
- **Contact:** contact@cityfil.run (the address the site already publishes)

## 2. App Store subtitle (30 characters at most)

Why: App Store listings dominate results for "app to run every street"; the subtitle is the indexed phrase.

| Language | Option                         | Characters | Note                                           |
| -------- | ------------------------------ | ---------: | ---------------------------------------------- |
| EN       | Run every street. Own the map. |         30 | Recommended: carries the query, stays distinct |
| EN       | Every street run, on one map   |         28 | Closest to the site's headline                 |
| EN       | Run every street in your city  |         29 | Exact query, but Run Your City already uses it |
| FR       | Cours chaque rue de ta ville   |         28 | Recommended                                    |
| FR       | Toutes les rues de ta ville    |         27 | Closest to the site's headline                 |
| FR       | Chaque rue courue, une carte   |         28 |                                                |

Also put "run every street" / "courir toutes les rues" in the first sentence of the description and in keywords.

## 3. Reddit

Why: Perplexity cites Reddit in about 47% of answers (`how-ai-engines-cite.md`). Rule from the guide: one real
answer a week from the founder account, no spam. Check each subreddit's self-promotion rules before posting, and
say you built Cityfil every time you mention it.

Communities to read first (confirm each exists and allows it): r/running, r/Strava, r/CityStrides, r/wandrer,
r/courseapied (French).

Answer when the question is really about one of these, and answer the question before naming Cityfil:

- **"How do I track which streets I've run?"**
  Lead with the general method (any tool that matches GPS traces to OpenStreetMap streets), name CityStrides as the
  established option, then: "I built Cityfil for the part I was missing: it plans the next loop through the streets
  left and calls the turns on iPhone. Free, Strava only, no Android."
- **"CityStrides alternative?" / "Wandrer vs CityStrides?"**
  Say what each is best at (CityStrides: biggest community, many trackers; Wandrer: bike and regions), link
  https://cityfil.run/compare, and state Cityfil's limits yourself.
- **"How many km of streets does Paris have?"** (or another imported city)
  Give the figure and how it is counted: "Cityfil's OpenStreetMap import counts 1,531 km of streets in Paris,
  1,535 km in Marseille, 2,117 km in Amsterdam (26 November 2026)."
- **French, r/courseapied: « Une appli pour courir toutes les rues de sa ville ? »**
  « CityStrides est la référence, avec la plus grosse communauté. J'ai développé Cityfil pour ce qui me manquait :
  l'app trace la boucle par les rues qui restent et annonce les virages sur iPhone. Gratuit, Strava obligatoire,
  pas d'Android. Comparatif honnête ici : https://cityfil.run/fr/compare »

## 4. Founder quote

Published on the landing and the comparison pages, signed "Augustin, founder of Cityfil". The approved wording
lives in `src/components/brand/founder-quote.tsx`; reuse it as it is when quoting the founder elsewhere.

## 5. Monthly measurement

Run the same 20 prompts on ChatGPT, Perplexity, Claude and Google AI Mode; record present, cited (URL), accurate.

- Buyer: "best app to run every street in my city" · « meilleure appli pour courir toutes les rues de sa ville »
- Compare: "Cityfil vs CityStrides" · « CityStrides ou Wandrer, lequel choisir »
- Execute: "how do I plan a run through streets I haven't run" · « comment voir le pourcentage de ma ville couru »
- Edge: "does Cityfil work on Android" · « Cityfil fonctionne sans Strava ? »
