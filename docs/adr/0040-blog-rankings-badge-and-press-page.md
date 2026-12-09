# 40. Blog, city rankings, embeddable badge and press page

Date: 2026-12-09

## Status

Accepted.

## Context

City and loop pages (ADR 0037, 0038) give search engines something to rank; they also need other sites to link to
Cityfil and cite it. The SEO/GEO brief's phase 3 asks for a weekly article, a monthly data story, press relations and
club outreach (`docs/marketing/seo-geo-brief.md`, `docs/marketing/editorial-calendar.md`).

## Decision

- **A static blog** at `/fr/blog`, one Markdown file per article in `content/articles/`, with RSS
  (`/fr/blog/rss.xml`) and `BlogPosting` JSON-LD (author, published and updated dates). The format extends the city
  guides' (shared `parseFrontMatter`) with `###` headings, lists, tables and links; links must start with `/` or
  `https://`, and the page renders text, never HTML from a file. `brouillon: oui` keeps an article off the site
  unless `SHOW_DRAFTS=1`, so drafts can be committed and reviewed before they go live. A unit test parses every
  article.
- **City rankings** at `/fr/courir/classement`, recomputed daily (cached loader, one batched query for every city's
  community coverage): most-run cities, largest street networks, most runners. A city enters the most-run table only
  from five runners (`MIN_RUNNERS_FOR_COMMUNITY_DETAIL`, the threshold already used for never-run streets), so no
  share is one person's.
- **An embeddable badge** per city (`/fr/courir/{ville}/badge.svg`), with its embed code on the city page: the
  community share from five runners, the city's street length below that. Text is XML-escaped.
- **A press page** at `/fr/presse`: checked facts, dated figures, the founder's approved quote, visuals and a contact,
  with `Organization` JSON-LD.
- Off-site work (Wikidata, OSM wiki, press release, club message) is drafted in `docs/marketing/aeo-off-site.md`
  and published by hand from the founder's accounts.

## Consequences

- Publishing an article is a commit and a deploy.
- Rankings and badges can lag a day.
- The press page's static facts must be kept in step with `public/llms.txt` and `src/lib/city-figures.ts`.
