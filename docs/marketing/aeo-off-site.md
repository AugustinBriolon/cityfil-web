# Off-site answer-engine drafts

Drafts to publish by hand from the founder's own accounts. Nothing here is posted automatically.
Method and sources: [aeo-resources](https://github.com/wespreadjam/aeo-resources) (`practical.md`,
`how-ai-engines-cite.md`). Facts match `public/llms.txt` and `src/lib/city-figures.ts`: update all three together.

## 1. AlternativeTo listing

Why: alternativeto.net is already cited by answer engines for "CityStrides alternative".
Where: <https://alternativeto.net/> → "Add application". List it as an alternative to CityStrides, Wandrer and
Run Your City.

- **Name:** Cityfil
- **Website:** https://cityfil.run
- **Platforms:** iPhone, Web
- **Licence / price:** Free
- **Tags:** running, street-completion, every-street, strava, route-planner, openstreetmap
- **Short description (under 160 characters):**
  Free street-completion running app: shows the share of each city you have run from Strava and plans runs through
  the streets you are missing.
- **Description:**
  Cityfil is a free street-completion running app for iPhone and the web. It reads your Strava history, shows what
  percentage of each city's streets you have run, and plans a loop of the distance you choose through streets you
  have not run yet. On iPhone a voice calls every turn with the screen locked. Each city has a leaderboard and three
  titles: Founder (first to run every street), Conqueror (fewest kilometres) and Keeper (most run this month).
  Streets come from OpenStreetMap and are cut into pieces of 50 m at most; a piece counts once 85% of it lies within
  20 m of a run. Limits: no Android app, a Strava account is required, and only runs and trail runs count.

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

## 4. Founder quote (not published yet)

The guide asks for one named quote per top page. It needs the founder's own words and the name to display.
Two starting points to rewrite, not to publish as they are:

- EN: "I had run for years and covered a fraction of my own town. Cityfil exists so that the next run goes
  somewhere new without planning it by hand."
- FR : « Je courais depuis des années et je n'avais couvert qu'une fraction de ma ville. Cityfil existe pour que
  la prochaine sortie passe ailleurs, sans la préparer à la main. »

## 5. Monthly measurement

Run the same 20 prompts on ChatGPT, Perplexity, Claude and Google AI Mode; record present, cited (URL), accurate.

- Buyer: "best app to run every street in my city" · « meilleure appli pour courir toutes les rues de sa ville »
- Compare: "Cityfil vs CityStrides" · « CityStrides ou Wandrer, lequel choisir »
- Execute: "how do I plan a run through streets I haven't run" · « comment voir le pourcentage de ma ville couru »
- Edge: "does Cityfil work on Android" · « Cityfil fonctionne sans Strava ? »
