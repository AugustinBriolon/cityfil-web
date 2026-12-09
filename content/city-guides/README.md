# City guides

One hand-written guide per city, shown on its page (`/fr/courir/{slug}`) under "Où courir à {ville}" (ADR 0039).

- **File name**: the city's slug, as in its page address: `paris.md` for `/fr/courir/paris`.
- **Format**: copy `_modele.md`. A header with `auteur:` and `mis_a_jour:` (YYYY-MM-DD), then paragraphs separated by
  a blank line and `## ` subheadings. Nothing else is interpreted: no links, bold or lists.
- **Content**: written in French by someone who runs there. Facts a runner can check on the spot (names, distances,
  opening hours), 400 to 800 words, the direct answer first.
- **Check**: `pnpm test src/server/cities` parses every guide and names the one that breaks the format.
- **Publishing**: commit and push; the guide shows as soon as the deploy is live.

Cities to write first (most searched): Paris, Marseille, Lyon, Toulouse, Nice, Nantes, Montpellier, Strasbourg,
Bordeaux, Lille. Only cities with a page can show a guide: check `/fr/courir` first.
