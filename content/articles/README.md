# Articles

One Markdown file per blog article, published at `/fr/blog/{file name}` (ADR 0040). The plan of what to write is in
`docs/marketing/editorial-calendar.md`.

- **File name**: the article's address, lowercase words joined by hyphens: `courir-toutes-les-rues-de-paris.md`.
- **Format**: copy `_modele.md`. Header fields: `titre`, `description`, `auteur`, `publie_le` (YYYY-MM-DD), and
  optionally `mis_a_jour`, `brouillon: oui` and `requete` (the search it targets, never shown). Body: paragraphs,
  `## ` and `### ` headings, `- ` lists, `|` tables and `[text](link)` links to `/a-page` or `https://…` only.
- **Drafts**: `brouillon: oui` keeps an article off the site. Preview drafts locally with `SHOW_DRAFTS=1 pnpm dev`.
  Remove the line (and set `publie_le`) to publish.
- **Check**: `pnpm test src/server/content` parses every article and names the one that breaks the format.
- **Rules**: the direct answer first, figures dated and sourced, no invented facts, a human reads every article
  before it is published.
