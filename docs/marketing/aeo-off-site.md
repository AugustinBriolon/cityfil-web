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
Checked on 8 December 2026: CB Insights has no self-serve way to add a company. There is no Cityfil profile, and
the only entry point is "Claim Your Profile: Submit Your Analyst Briefing Request" on existing profiles, a form that
asks for first name, last name, email, company name and URL so their team can review it. The draft below is kept for
that briefing, or for when Cityfil gets picked up by their own data.

Nothing below is invented; headquarters, status and founder name were confirmed by the founder.

- **Company name:** Cityfil
- **Website:** https://cityfil.run
- **Founded:** 2026
- **Headquarters:** Paris, France
- **Status:** Private, bootstrapped (no outside funding)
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
- **Founder:** Augustin, founder (first name only, as on the site)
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

## 3. CityStrides forum and Reddit

Why: Perplexity cites Reddit in about 47% of answers (`how-ai-engines-cite.md`), and the 8 December baseline found
CityStrides' own forum (community.citystrides.com) cited on four "how" prompts (8, 12, 15, 17).

### CityStrides forum: what was checked on 8 December 2026

- It is CityStrides' own Discourse forum, run by its founder. Its guidelines ban spam and ask to "avoid even the
  appearance" of it; there is no explicit rule on mentioning other apps.
- Its founder is building automatic route generation himself: "Automatically Generate Routes" (Ideas, 75 posts,
  last active 28 November 2026) has an "Area" route builder in private beta. **Do not post about Cityfil there**: it
  would read as poaching in the competitor's own feature thread.
- The right place is "What's Your Navigation Setup?" (General, 39 posts, last reply 5 April 2026), where runners
  already share third-party tools (Footpath, RideWithGPS, printed maps). Post once, from your own account, and
  answer replies.

### Draft for "What's Your Navigation Setup?"

> Here's mine, with a disclosure first: I built Cityfil, a free iPhone and web app for this step.
>
> - **Plan:** I give a distance and Cityfil draws a loop from where I'm standing through streets I haven't run yet,
>   based on my Strava history. When only scattered streets are left, it gathers them into one loop.
> - **Navigate:** the iPhone calls each turn out loud with the screen locked, so the phone stays in my pocket.
> - **Track:** it reads the same Strava runs, so CityStrides keeps syncing as usual. Cityfil does its own matching on OpenStreetMap, so the two percentages won't be identical.
>
> Limits: no Android app (the web app works there, without voice), and it only reads runs from Strava. Questions and bug reports welcome.

Rules for posting: one post, your own account, disclosure in the first line, no link unless someone asks (the name
is searchable), and never in CityStrides' feature-request or support threads.

### Reddit

Communities to read first (confirm each exists and allows it): r/running, r/Strava, r/CityStrides, r/wandrer,
r/courseapied (French). Answer the question before naming Cityfil, and say you built it every time.

- **"How do I track which streets I've run?"**
  Lead with the general method (any tool that matches GPS traces to OpenStreetMap streets), name CityStrides as the
  established option, then: "I built Cityfil for the part I was missing: it plans the next loop through the streets
  left and calls the turns on iPhone. Free, Strava only, no Android."
- **"CityStrides alternative?" / "Wandrer vs CityStrides?"**
  Say what each is best at (CityStrides: biggest community, many trackers; Wandrer: bike and regions), link
  https://cityfil.run/compare, and state Cityfil's limits yourself.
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
