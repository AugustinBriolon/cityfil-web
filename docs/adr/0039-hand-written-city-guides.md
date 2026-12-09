# 39. Hand-written city guides

Date: 2026-12-09

## Status

Accepted.

## Context

City pages (ADR 0037) carry figures but nothing a local runner would say: where the quays are, which park closes at
night, where the climbs are. Search engines and answer engines reward first-hand knowledge, and invented local facts
would mislead runners. The SEO/GEO brief asks for guides to the ten largest cities, written by people who run there.

## Decision

- **One Markdown file per city** in `content/city-guides/{slug}.md`, shown on the city page under "Où courir à
  {ville}", signed by its author with its update date (also the page's `author` in JSON-LD).
- **A small format, parsed by our own code** (`parseCityGuide`): a header with `auteur:` and `mis_a_jour:`, then
  paragraphs and `## ` subheadings. Nothing else is interpreted and text is rendered as text, so a guide can never
  inject markup; no Markdown dependency.
- **Checked in CI**: a unit test parses every guide and names the one that breaks the format.
- **Read on every render, outside the data cache**, because the data cache outlives deploys: a guide shows with the
  deploy that ships it. The file is shipped with the city page through `outputFileTracingIncludes`.

## Consequences

- Writing a guide is a commit; there is no editor in the admin console.
- A guide can only appear on a city that has a page.
